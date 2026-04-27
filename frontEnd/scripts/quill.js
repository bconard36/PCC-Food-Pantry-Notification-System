/* 
Author: Nelson Jeffers
Date: 4/25/2026
Description: Adds the Quilljs Rich Text Editor to the Send Notification Page.
*/
  
document.addEventListener('DOMContentLoaded', () => {
  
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

  const toolbarOptions = [
    [{ font: [] }],

    [{ header: [1, 2, 3, false] }],

    ["bold", "italic", "underline"],

    [{ color: [] }],

    [{ list: "ordered" }, { list: "bullet" }],

    [{ align: [] }],

    ["link", "image"]

  ];

  const quill = new Quill('#editor-container', {
    modules: {
      toolbar: toolbarOptions
    },
    theme: 'snow'
  });


  const resetForm = () => {
    document.querySelector('[name="new-notif"]').value = initialData.subject;
    quill.setContents(initialData.about);
  };

  resetForm();

  const form = document.querySelector('form');
  form.addEventListener('formdata', (event) => {
    // Append Quill content before submitting
    event.formData.append('about', JSON.stringify(quill.getContents().ops));
  });

  document.querySelector('#resetForm').addEventListener('click', () => {
    resetForm();
  });

  const sendForm = () => {}

  document.querySelector('#sendForm').addEventListener('click', () => {

  })
});