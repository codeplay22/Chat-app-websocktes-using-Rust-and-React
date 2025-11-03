use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;
use ws::util::Token;
use ws::{Handler, Message, Result, Sender, listen};
use serde::{Deserialize,Serialize};


#[derive(Deserialize,Serialize,Debug)]
struct Incoming{
    text:String
}


#[derive(Deserialize,Serialize)]
struct BroadcastMsg{
    client_num:u32,
    text:String
}

struct Server {
    out: Sender,
    peers: Rc<RefCell<HashMap<Token, Sender>>>,

}
impl Handler for Server {
    fn on_open(&mut self, _: ws::Handshake) -> Result<()> {
        let token = self.out.token();
        self.peers.borrow_mut().insert(token, self.out.clone());
        let id = self.out.connection_id();
        
        // send the welcome
        let welcome = serde_json::to_string(&BroadcastMsg { client_num: id, text: "__WELCOME__".into() }).unwrap();
        self.out.send(welcome)?;
        println!("Client connected: {:?}", token);
        Ok(())
    }

    fn on_message(&mut self, msg: Message) -> Result<()> {
        let my_token = self.out.token();

        let peers = self.peers.borrow();
        let raw = msg.into_text()?;
        
        let incoming_msg = match serde_json::from_str::<Incoming>(&raw.clone()){
            Ok(msg) => msg,
            Err(_) => Incoming { text: raw },
        };
        let id = self.out.connection_id();
        
        let broadcast = BroadcastMsg{
            client_num:id,
            text:incoming_msg.text
        };
        let bsmg = serde_json::to_string(&broadcast).unwrap();
        for (token, client) in peers.iter() {
            if *token != my_token {
                println!("*token is {:?}", *token);
                let _ = client.send(bsmg.clone());
            }
        }

        Ok(())
    }

    fn on_close(&mut self, code: ws::CloseCode, reason: &str) {
        let token = self.out.token();
        self.peers.borrow_mut().remove(&token);
        println!("total number of clients active {}",self.peers.borrow().len());
        println!("Client {:?} disconnected: {:?} ({})", token, code, reason);
    }
}

fn main() {
    // Start WebSocket server on port 3012
    let peers = Rc::new(RefCell::new(HashMap::new()));
 
    println!("WebSocket server running on ws://127.0.0.1:3012");
    listen("127.0.0.1:3012", |out: Sender| Server {
        out,
        peers: peers.clone()
    })
    .unwrap();
}
