// Helper function to show messages
function showMessage(message, type = 'success') {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Registration form handler
const registrationForm = document.getElementById('registrationForm');
if (registrationForm) {
    registrationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = {
            phone_number: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            street_name: document.getElementById('street').value,
            side: document.getElementById('side').value
        };

        try {
            const response = await fetch('/api/users/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Successfully registered! You will receive SMS alerts the evening before street sweeping.', 'success');
                registrationForm.reset();
            } else {
                if (data.errors && data.errors.length > 0) {
                    const errorMessages = data.errors.map(err => err.message).join(', ');
                    showMessage(errorMessages, 'error');
                } else {
                    showMessage(data.error || 'Registration failed. Please try again.', 'error');
                }
            }
        } catch (error) {
            showMessage('Network error. Please check your connection and try again.', 'error');
            console.error('Error:', error);
        }
    });
}
