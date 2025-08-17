const express = require('express')
const socket = require('socket.io')
const http = require('http')
const { Chess } = require('chess.js')
const PORT = process.env.PORT || 3000
const app = express()
const path = require('path')
const { title } = require('process')
const { log } = require('console')

const server = http.createServer(app)
const io = socket(server)


const chess = new Chess()
let players = {};
let currentPlayer = 'w'

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')))

app.get('/', (req, res) => {
    res.render("index", { title: "Chess Game" })
}
)
// receive the message from the client
// and send message back to client
io.on("connection", (unquieSocket) => {


    if (!players.white) {
        players.white = unquieSocket.id;
        unquieSocket.emit("playersRole", "w")
    }
    else if (!players.black) {
        players.black = unquieSocket.id;
        unquieSocket.emit("playersRole", "b")
    }

    else {
        unquieSocket.emit("spectatorRole")
    }

    unquieSocket.on("disconnect", () => {
        if (unquieSocket.id === players.white) {
            delete players.white;
        }
        else if (unquieSocket.id === players.black) {
            delete players.black;
        }
    }
    )
    unquieSocket.on("move", (move) => {
        try {

            if (chess.turn() === "w" && unquieSocket.id === !players.white) return;
            if (chess.turn() === "b" && unquieSocket.id === !players.black) return
            const result = chess.move(move)
            if (result) {
                currentPlayer = chess.turn();
                io.emit("move", move);
                io.emit("boardState", chess.fen())
            } else {
                console.log("something went wrong", move)
                unquieSocket.emit("invalidMove", move);

            }
        } catch (error) {
            console.log(error)
            console.log("invalid move :", move)

        }
    }
    )

})

server.listen(PORT, () => {
    console.log(PORT, 'is running')
}
)
