
document.addEventListener('DOMContentLoaded', function() {
  
  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // By default, load the inbox
  load_mailbox('inbox');
});

function compose_email() {
  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector('#view-mail').style.display = 'none'

  
  //defining function to make POST request on submit of compose email form
  document.querySelector('#compose-form').onsubmit = (event) => {
    event.preventDefault();

    const recipients = document.querySelector('#compose-recipients').value;
    const subject = document.querySelector('#compose-subject').value;
    const body = document.querySelector('#compose-body').value;

    
    fetch('/emails', {
      method: 'POST',
      body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body
      })
    })
    .then(response => response.json())
    .then(result => {
      console.log(result);
      load_mailbox('sent');
    })
    .catch(error => {
      console.error('Error:', error);
    });
    
  }

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
  document.querySelector('#compose_submit_button').style.marginTop ='10px';
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#view-mail').style.display = 'none'


  document.querySelector('#emails-view').innerHTML = '';
  document.querySelector('#emails-view').innerHTML = `<h3 id="mailbox_name">${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

 
  // Show the all the emails in requested mailbox
  fetch(`/emails/${mailbox}`)
  .then(response => response.json())
  .then(emails => {
    emails.forEach(email => {
      display_email(email)
      console.log(email)
    })
  })
  
  //defining a separate function to display each email
  function display_email(email) {
    const email_element = document.createElement('div');
    email_element.className = 'email_element';
    
    if (email.read === false) {
      email_element.style.backgroundColor = 'white';
    }
    else{
      email_element.style.backgroundColor =  '#B7C4CF';
    }


    const email_element_top = document.createElement('div');
    email_element_top.className = 'email_element_top';
    email_element_top.innerHTML = `<p id="email_top_sender">${email.sender}:</p>
                                    <p id="email_top_subject">${email.subject}</p>`;
    
    const email_element_bottom = document.createElement('div');
    email_element_bottom.className = 'email_element_bottom';
    email_element_bottom.innerHTML = `<p>${email.timestamp}</p>`;

    email_element.addEventListener('click', () => {
      view_mail(email);
    });

    email_element.addEventListener('mouseover', () => {
      email_element.style.cursor = 'pointer';
    });

    email_element.append(email_element_top);
    email_element.append(email_element_bottom);
    document.querySelector('#emails-view').append(email_element);
  }


}

//defining a function to view mail on click of specific mail and update read status
function view_mail(email){
  // Show view mail view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#view-mail').style.display = 'block'
  document.querySelector('#archive-button').innerHTML = '';
  document.querySelector('#reply-button').innerHTML = '';


  if (email.read === false ){
    fetch(`/emails/${email.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        read: true
      })
    })
    .then(response => response.json())
    .then(result => {
      console.log("read update",result);
    })
    .catch(error => {
      console.error('Error:', error);
    });
  }

  const username = document.querySelector('#username').innerHTML;

  console.log(email.sender,username);
  if (email.sender != username){
    const archive_button = document.createElement('div');

    archive_button.classList.add('material-icons', 'icons-size');
    archive_button.textContent = email.archived ? 'unarchive' : 'archive'; 
    archive_button.style.fontSize = '40px';
    archive_button.addEventListener('mouseover', () => {
      archive_button.style.cursor = 'pointer';
    });
    
    archive_button.addEventListener('click',() => {
      archive(email);
    });
    
    document.querySelector('#archive-button').append(archive_button);
  }else{
    console.log("this is sent by me")
  };


  const reply_button = document.getElementById('reply-button');
  reply_button.innerHTML = `<button>Reply</button>`;
  reply_button.addEventListener('click',() => {
    reply_compose_email(email);
  })


  
  document.querySelector('#view-mail-top-sender').innerHTML = `<p>${email.sender}</p>`;
  document.querySelector('#view-mail-top-recipents').innerHTML = `<p>to:${email.recipients}</p>`;
  document.querySelector('#view-mail-top-subject').innerHTML = `<p>${email.subject}</p>`;
  document.querySelector('#view-mail-top-timestamp').innerHTML = `<p>${email.timestamp}</p>`;
  document.querySelector('#view-mail-top-body').innerHTML = `<p>${email.body}</p>`;

  document.querySelector('#reply-button').append(reply_button);
}

//defininf a function to archieve or unarchieve depending on the current state
function archive(email){
  console.log(email.id)

  if(email.archived === true){
    archive_state = false;
  }else{
    archive_state = true;
  }
  console.log("arch_state",archive_state)

  fetch(`/emails/${email.id}`, {
    method: 'PUT',
    body: JSON.stringify({
      archived: archive_state
    })
  })
  .then(response => response.json())
  .then(result => {
    console.log(result);
  })
  .catch(error => {
    console.error('Error:', error);
  });
  load_mailbox('inbox');
}

//defining a function to display compose form to reply email and add 'RE' to subject

function reply_compose_email(email) {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector('#view-mail').style.display = 'none'

  document.querySelector('#compose-recipients').value = email.sender;

  if (email.subject.startsWith("Re")){
    document.querySelector('#compose-subject').value = `${email.subject}`;
  } else {
    document.querySelector('#compose-subject').value = `Re:${email.subject}`;
  }

  document.querySelector('#compose-body').value= `On ${email.timestamp} ${email.sender} wrote: ${email.body} `;

  document.querySelector('#compose-form').onsubmit = (event) => {
    event.preventDefault();

    const recipients = document.querySelector('#compose-recipients').value;
    const subject = document.querySelector('#compose-subject').value;
    const body = document.querySelector('#compose-body').value;

    fetch('/emails', {
      method: 'POST',
      body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body
      })
    })
    .then(response => response.json())
    .then(result => {
      console.log(result);
      load_mailbox('sent');
    })
    .catch(error => {
      console.error('Error:', error);
    });
  }


}