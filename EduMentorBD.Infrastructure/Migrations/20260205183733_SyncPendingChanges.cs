using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EduMentorBD.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SyncPendingChanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Level",
                table: "Courses");

            migrationBuilder.RenameColumn(
                name: "SortOrder",
                table: "CourseVideos",
                newName: "SectionId");

            migrationBuilder.RenameColumn(
                name: "IsPreviewAvailable",
                table: "CourseVideos",
                newName: "IsPreview");

            migrationBuilder.RenameColumn(
                name: "Duration",
                table: "CourseVideos",
                newName: "OrderIndex");

            migrationBuilder.AddColumn<int>(
                name: "CategoryId",
                table: "Students",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "GroupId",
                table: "Students",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CategoryId",
                table: "Departments",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "DurationSeconds",
                table: "CourseVideos",
                type: "float",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.CreateIndex(
                name: "IX_Departments_CategoryId",
                table: "Departments",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseVideos_SectionId",
                table: "CourseVideos",
                column: "SectionId");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseVideos_CourseSections_SectionId",
                table: "CourseVideos",
                column: "SectionId",
                principalTable: "CourseSections",
                principalColumn: "Id",
                onDelete: ReferentialAction.NoAction);

            migrationBuilder.AddForeignKey(
                name: "FK_Departments_Categories_CategoryId",
                table: "Departments",
                column: "CategoryId",
                principalTable: "Categories",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseVideos_CourseSections_SectionId",
                table: "CourseVideos");

            migrationBuilder.DropForeignKey(
                name: "FK_Departments_Categories_CategoryId",
                table: "Departments");

            migrationBuilder.DropIndex(
                name: "IX_Departments_CategoryId",
                table: "Departments");

            migrationBuilder.DropIndex(
                name: "IX_CourseVideos_SectionId",
                table: "CourseVideos");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "GroupId",
                table: "Students");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "Departments");

            migrationBuilder.DropColumn(
                name: "DurationSeconds",
                table: "CourseVideos");

            migrationBuilder.RenameColumn(
                name: "SectionId",
                table: "CourseVideos",
                newName: "SortOrder");

            migrationBuilder.RenameColumn(
                name: "OrderIndex",
                table: "CourseVideos",
                newName: "Duration");

            migrationBuilder.RenameColumn(
                name: "IsPreview",
                table: "CourseVideos",
                newName: "IsPreviewAvailable");

            migrationBuilder.AddColumn<string>(
                name: "Level",
                table: "Courses",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "");
        }
    }
}
