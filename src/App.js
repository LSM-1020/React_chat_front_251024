import "./App.css";
import { useEffect, useState, useRef } from "react";

function App() {
  const [messages, setMessages] = useState([]); //서버에서 온 메세지들이 저장될 배열
  const [input, setInput] = useState(""); //사용자가 새로입력한 메세지
  const [nickName, setNickName] = useState(""); //채팅시 사용할 닉네임
  const ws = useRef(null); //websocket 객체 참조할 변수
  //useRef는 컴포넌트가 리랜더링이 되어도 초기화되지 않는 변수로 만들어줌
  //webSocket 인스턴스를 계속해서 저장하기 위해 useRef를 사용
  //컴포넌트 랜더링 일어나도 ws.current에 저장된 websocket 객체는 계속 유지됨
  const sendMessage = () => {
    if (nickName.trim() === "") {
      alert("닉네임을 입력해주세요");
      return;
    }
    if (input.trim() !== "") {
      //공백이 아니면
      ws.current.send(`${nickName}: ${input}`); //input을 보내라
      setInput(""); //메세지 보내고 초기화
    } else {
      alert("내용을 입력해주세요");
      return;
    }
  };

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8888/ws/chat"); //=>http://과 같음, 웹소켓 연결 생성
    ws.current.onopen = () => console.log("웹소켓 연결 성공");

    //서버가 메세지를 보내오면 호출되는 메소드->onmessage
    ws.current.onmessage = (event) => {
      let newMsg = event.data;
      //:로 자르면 배열이 3개 만들어짐 2c88c394-d635-404a-55b9-b43867398c30:호랑이: 어흥-> 배열 index 1부터 가져오면됨
      newMsg = newMsg.split(":").slice(1).join(":").trim();

      //서버가 보내온 메세지를 기존 메세지 배열에 추가
      setMessages((prevMsg) => [...prevMsg, newMsg]);
      //기존 메세지-> prevMsg
      //event.data-> 서버가 보낸 메시지1개(가장최근 보낸)
      //배열은 prevMsg를 먼저 찍고, 최근 메세지는 아래에 찍힘
    };

    //사용자가 웹브라우저를 닫거나 연결을 끊으면 호출
    ws.current.onclose = () => console.log("연결 종료");

    //에러발생시 호출
    ws.current.onerror = (err) => console.error("웹소켓에러", err);

    return () => ws.current.close(); //컴포넌트 사라질때 웹소켓 닫기
  }, []);
  return (
    <div className="App">
      <h2>리엑트+스프링부트 웹소켓 채팅</h2>
      <input
        placeholder="닉네임 입력"
        value={nickName}
        onChange={(e) => setNickName(e.target.value)}
        style={{
          width: 600,
          padding: 10,
          marginBottom: 10,
          backgroundColor: "yellow",
        }}
      ></input>
      <div
        style={{
          border: "1px solid #ddd",
          height: 300,
          padding: 10,
          overflowY: "auto",
        }}
      >
        {messages.map((msg, index) => (
          <div key={index}>{msg}</div>
        ))}
      </div>
      <input
        style={{ width: 600, padding: 10 }}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />
      <button onClick={sendMessage}>입력</button>
    </div>
  );
}

export default App;
