/*
Author: Nelson Jeffers
Date: 5/1/2026
Overview: This Javascript file creates the rich text editor for the message section of the notification page.
*/

//Class to iniate the text boxes for the Notifications
class Notification {
    constructor(subject = "", message = "") {
      this.subject = subject;
      this.message = message;
    }

    update(subject, message) {
      this.subject = subject;
      this.message = message;
    }
}

//Implements the Rich Text Editor
class NotificationEditor {
    constructor() {
      this.form = document.getElementById("notifForm");
      this.subjectInput = document.getElementById("subject");
      this.hiddenMessage = document.getElementById("hiddenMessage");
      this.resetBtn = document.getElementById("resetForm");
      this.notificationTemplate = document.getElementById("notificationTemplate");
      this.editorContainer = document.getElementById("editor-container");

      this.notification = new Notification();

      //Rich Text Editor Toolbar Settings
      this.toolbarOptions = [
        [{ font: [] }],
        [{ size: ["small", false, "large", "huge"] }],
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline"],
        [{ color: [] }],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ align: [] }],
      ];

      //Initates the Quill Rich Text Editor
      this.quill = new Quill(this.editorContainer, {
        theme: "snow",
        modules: {
          toolbar: this.toolbarOptions
        }
      });

      this.bindEvents();
    }

    //Adds Button Functionality to the Form
    bindEvents() {
      this.form.addEventListener("submit", () => this.handleSumbit());

      this.resetBtn.addEventListener("click", () => this.resetForm());

      if (this.notificationTemplate) {
        this.notificationTemplate.addEventListener(
          "change",
          () => this.loadTemplate()
        );
      }
    }

    loadTemplate() {
      const option =
        this.notificationTemplate.options[
          this.notificationTemplate.selectedIndex
        ];
      this.subjectInput.value=
        option.dataset.subject || "";
      this.quill.root.innerHTML =
        option.dataset.body || "";
    }

    //Submit Button Function
    handleSumbit() {
      const subject =
        document.getElementById("subject")
          .value
          .trim();

      const message =
        this.quill.getText()
          .trim();

      if (!subject) {
        alert("Subject cannot be blank");
        event.preventDefault();
        return;
      }

      if (!message) {
        alert("Message cannot be blank");
        event.preventDefault();
        return;
      }
      
      this.hiddenMessage.value = this.quill.root.innerHTML;
    }

    //Clear Form Function
    resetForm() {
      this.subjectInput.value = "";
      this.quill.setText("");
    }
}

//Initializes Rich Text Editor on Page Load
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("editor-container")) {
    new NotificationEditor();
  }
});