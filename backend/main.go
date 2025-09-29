package main

import (
	"encoding/json"
	"log"

	"github.com/gofiber/contrib/websocket"
	"github.com/gofiber/fiber/v2"
)

type req struct {
	Messagetype string          `json:"type"`
	Id          int             `json:"id"`
	IdDest      int             `json:"idDest"`
	Data        json.RawMessage `json:"data"`
}
type offer struct {
	Sdp string `json:"sdp"`
}
type answer struct {
	Sdp string `json:"sdp"`
}

func main() {
	app := fiber.New()
	userMap := make(map[int]*websocket.Conn)
	app.Use("/", func(c *fiber.Ctx) error {
		// IsWebSocketUpgrade returns true if the client
		// requested upgrade to the WebSocket protocol.
		if websocket.IsWebSocketUpgrade(c) {
			c.Locals("allowed", true)
			return c.Next()
		}
		return fiber.ErrUpgradeRequired
	})

	app.Get("/", websocket.New(func(c *websocket.Conn) {
		defer c.Close()

		var (
			mt  int
			msg []byte
			err error
		)
		for {
			if mt, msg, err = c.ReadMessage(); err != nil {
				log.Println("read:", err)
				break
			}
			log.Printf("recv: %s", msg)
			var req1 req
			json.Unmarshal([]byte(msg), &req1)
			if req1.Messagetype == "ping" {
				userMap[req1.Id] = c
			}
			if req1.Messagetype == "offer" {
				userMap[req1.IdDest].WriteMessage(mt, req1.Data)
			}
			//fmt.Println(userMap)

			if err = c.WriteMessage(mt, msg); err != nil {
				log.Println("write:", err)
				break
			}
		}

	}))

	log.Fatal(app.Listen(":3000"))
	// Access the websocket server: ws://localhost:3000/ws/123?v=1.0
	// https://www.websocket.org/echo.html
}
