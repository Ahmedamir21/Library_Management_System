// Profile: change the name, the phone and the password

// the librarian has no phone number on record
if (document.querySelector('.who-text .role') && document.querySelector('.who-text .role').textContent.trim() === 'librarian') {
  const phone = document.getElementById('phone-field');
  if (phone) phone.hidden = true;
}

async function loadProfile() {
  try {
    const p = await api('/profile');
    document.getElementById('p-name').value = p.full_name;
    document.getElementById('p-phone').value = p.phone || '';
    document.getElementById('p-email').textContent = p.email;
  } catch (err) {
    toast(err.message, 'error');
  }
}

document.getElementById('profile-form').onsubmit = async (e) => {
  e.preventDefault();
  const msg = document.getElementById('p-msg');
  msg.textContent = '';
  try {
    const res = await api('/profile', { method: 'PUT', body: {
      full_name: document.getElementById('p-name').value,
      phone: document.getElementById('p-phone').value,
      current_password: document.getElementById('p-current').value,
      new_password: document.getElementById('p-new').value,
    }});
    document.getElementById('p-current').value = '';
    document.getElementById('p-new').value = '';
    toast(res.message);
    loadProfile();
  } catch (err) {
    msg.textContent = err.message;
  }
};

loadProfile();

function onLanguageChanged() {
  loadProfile();
}
