const firebaseConfig = {
  apiKey: "AIzaSyBGgBN394MNxb5Y3qgI5qFNYBsU4l1Tc4k",
  authDomain: "christmastree-2b825.firebaseapp.com",
  databaseURL: "https://christmastree-2b825-default-rtdb.firebaseio.com",
  projectId: "christmastree-2b825",
  storageBucket: "christmastree-2b825.firebasestorage.app",
  messagingSenderId: "741548244303",
  appId: "1:741548244303:web:ba59caec26fcc466f4593a"
}; 

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");
 
 
const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
 
const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");
 
const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readDrawing = document.getElementById("readDrawing");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

const canvas = document.getElementById("drawCanvas");
const ctx = canvas.getContext("2d");
ctx.lineWidth = 6;
ctx.lineCap = "round"
ctx.strokeStyle = "#062d14"

let drawing = false;
function cpos(e){
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * canvas.width / r.width,
            (e.clientY - r.top) * canvas.height / r.height];
}

canvas.addEventListener("pointerdown", e => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(...cpos(e));
});

canvas.addEventListener("pointermove", e => {
    if (!drawing) return;
    ctx.lineTo(...cpos(e));
    ctx.stroke();
});

canvas.addEventListener("pointerup", () => drawing = false);
canvas.addEventListener("pointercancel", () => drawing = false);

form.addEventListener("change", () => {
    canvas.hidden = form.querySelector("input[name='gift']:checked").value !== "draw";
});


let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;
 
function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.drawing || gift.picture;   // was: image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";

    image.addEventListener("click", function () {
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;

        if (gift.drawing) {
            readGift.hidden = true;
            readGift.removeAttribute("src");
            readDrawing.src = gift.drawing;
            readDrawing.hidden = false;
        } else {
            readDrawing.hidden = true;
            readDrawing.removeAttribute("src");
            readGift.src = gift.picture;
            readGift.hidden = false;
        }

        readBox.showModal();
    });

    tree.appendChild(image);
    giftCount = giftCount + 1;
    count.textContent = "gifts: " + giftCount;
}
notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
});
 
 
hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});
 
function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}
 
cancelButton.addEventListener("click", stopPlacing);
 
 
tree.addEventListener("click", function (event) {
    if (!placing) return;
 
    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);
 
    stopPlacing();
    writeBox.showModal();
});
 

notebook.on("value", () => {}, (err) =>{
    console.error("firebase read no worky", err);
});

form.addEventListener("submit", function (event) {
    event.preventDefault();
    const selected = form.querySelector("input[name='gift']:checked").value;
    const isDraw = selected === "draw";
    const picture = isDraw ? "assets/present.png" : selected;
    const drawingData = isDraw ? canvas.toDataURL("image/png") : "";
    const message = messageInput.value.trim();
    if (!message){
        alert("please write a message!");
        return;
    }
    const payload = {
        name: nameInput.value.trim(),
        message: messageInput.value.trim(),
        picture: picture,
        x: tapX,
        y: tapY,
        drawing: drawingData,
    };


    notebook.push(payload, (err) =>{
        if(err){
            console.error("firebase write no worky :c", err);
            alert("cant save" + err.message);
            return;
        }
        messageInput.value = "";
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        writeBox.close();
    });
});
 
 
formCancel.addEventListener("click", function () {
    writeBox.close();
});
 
closeButton.addEventListener("click", function () {
    readBox.close();
});
