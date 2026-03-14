const btn = document.getElementById("chatbot-btn");
const box = document.getElementById("chatbot-box");
const close = document.getElementById("close-chat");
const sendBtn = document.getElementById("send-btn");

btn.onclick = () => {
  box.style.display = "flex";
};

close.onclick = () => {
  box.style.display = "none";
};

sendBtn.onclick = () => {

  const input = document.getElementById("chat-input");
  const msg = input.value;

  if(msg.trim() === "") return;

  const chat = document.getElementById("chat-messages");

  chat.innerHTML += `<p><b>You:</b> ${msg}</p>`;

  fetch("/chatbot",{
    method:"POST",
    headers:{
      "Content-Type":"application/json"
    },
    body: JSON.stringify({message:msg})
  })
  .then(res=>res.json())
  .then(data=>{
    chat.innerHTML += `<p><b>AI:</b> ${data.reply}</p>`;
    chat.scrollTop = chat.scrollHeight;
  });

  input.value="";
};