/* 
Author: Nelson Jeffers
Date: 4/25/2026
Description: Adds the Quilljs Rich Text Editor to the Send Notification Page.
*/
  
document.addEventListener('DOMContentLoaded', () => {
  //Creates initial information in Subject bar and message textbox
  const initialData = {
    subject: 'Subject',
    // `about` is a Delta object
    // Learn more at: https://quilljs.com/docs/delta
    about: [
      {
        insert:
          'Lorem ipsum...',
      },
    ],
  };  
  //Rich Text Editor Toolbar Settings
  const toolbarOptions = [
    [{ font: [] }],

    [{ header: [1, 2, 3, false] }],

    ["bold", "italic", "underline"],

    [{ color: [] }],

    [{ list: "ordered" }, { list: "bullet" }],

    [{ align: [] }],

    ["link", "image"]

  ];
  //Creates Toolbar
  const quill = new Quill('#editor-container', {
    modules: {
      toolbar: toolbarOptions
    },
    theme: 'snow'
  });

  //Function to reset form data
  const resetForm = () => {
    document.querySelector('[name="new-notif"]').value = initialData.subject;
    quill.setContents(initialData.about);
  };

  //Initializes form
  resetForm();


  const form = document.querySelector('form');
  form.addEventListener('formdata', (event) => {
    // Append Quill content before submitting
    event.formData.append('about', JSON.stringify(quill.getContents().ops));
  });

  //Cancel button resets data to the initialData constant
  document.querySelector('#resetForm').addEventListener('click', () => {
    resetForm();
  });

  //Function to send form data to database (Will be moved to new JS file later)
  const sendForm = () => {}

  //Send button functionality
  document.querySelector('#sendForm').addEventListener('click', () => {

  })
});