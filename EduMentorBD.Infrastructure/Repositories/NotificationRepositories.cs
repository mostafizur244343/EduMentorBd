using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;

namespace EduMentorBD.Infrastructure.Repositories
{
    public class NotificationRepository : GenericRepository<Notification>, INotificationRepository
    {
        public NotificationRepository(ApplicationDbContext context) : base(context)
        {
        }
    }
}