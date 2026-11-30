using Microsoft.AspNetCore.SignalR;

namespace EduMentorBD.WebAPI.Hubs
{
    public class ChatHub : Hub
    {
        // Clients connect to this Hub. 
        // Frontend will call "JoinGroup" to enter a specific chat session (room).
        public async Task JoinChatSession(string chatSessionId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, chatSessionId);
        }

        public async Task SendMessage(string chatSessionId, string user, string message)
        {
            // Broadcast to everyone in that specific Chat Session ID
            await Clients.Group(chatSessionId).SendAsync("ReceiveMessage", user, message);
        }
    }
}