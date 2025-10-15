from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List

router = APIRouter()


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            await connection.send_json(message)


manager = ConnectionManager()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket for real-time AQI updates and alerts.
    """
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Process incoming messages
            await websocket.send_json({"message": "pong"})
    except WebSocketDisconnect:
        manager.disconnect(websocket)


@router.get("/health")
async def get_health_alerts(location_id: str):
    """
    Get health recommendations based on current AQI.
    """
    # TODO: Implement logic
    return {
        "location_id": location_id,
        "alerts": [
            {
                "level": "severe",
                "message": "Avoid outdoor activities",
                "recommendation": "Use N95 masks if going outside"
            }
        ]
    }
