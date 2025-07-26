 // Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.3.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.3.0/firebase-auth.js";
import { getFirestore, setDoc, doc } from "https://www.gstatic.com/firebasejs/11.3.0/firebase-firestore.js"

const firebaseConfig = {
    apiKey: "AIzaSyDt_sRvpXEbPv2YdaeBy-0fXTnOai20LL4",
    authDomain: "register-b6e5a.firebaseapp.com",
    projectId: "register-b6e5a",
    storageBucket: "register-b6e5a.appspot.com",
    messagingSenderId: "771577693897",
    appId: "1:771577693897:web:e6eef88f60e116ad22ef18"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore();

function showMessage(message, divId) {
    var messageDiv = document.getElementById(divId);
    messageDiv.style.display = "block";
    messageDiv.innerHTML = message;
    messageDiv.style.opacity = 1;
    setTimeout(function() {
        messageDiv.style.opacity = 0;
    }, 5500);
}

function validateInput(email, password, firstName, lastName) {
    if (!email || !password || !firstName || !lastName) {
        return "All fields are required";
    }
    if (password.length < 6) {
        return "Password must be at least 6 characters long";
    }
    return null;
}

const signUp = document.getElementById('submitSignUp');
signUp.addEventListener('click', async (event) => {
    event.preventDefault();
    
    const email = document.getElementById('rEmail').value.trim();
    const password = document.getElementById('rPassword').value;
    const firstName = document.getElementById('fName').value.trim();
    const lastName = document.getElementById('lName').value.trim();

    // Validate input
    const validationError = validateInput(email, password, firstName, lastName);
    if (validationError) {
        showMessage(validationError, 'signUpMessage');
        return;
    }

    try {
        // Create user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Prepare user data
        const userData = {
            email: email,
            firstName: firstName,
            lastName: lastName,
            createdAt: new Date().toISOString()
        };

        // Save user data to Firestore
        const docRef = doc(db, "users", user.uid);
        await setDoc(docRef, userData);
        
        showMessage('Account Created Successfully', 'signUpMessage');
        
        // Delay redirect slightly to show success message
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);

    } catch (error) {
        console.error("Error during sign up:", error);
        let errorMessage = 'Unable to create user';
        
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'Email address already exists!';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Invalid email address format';
                break;
            case 'auth/operation-not-allowed':
                errorMessage = 'Email/password accounts are not enabled. Please contact support.';
                break;
            case 'auth/weak-password':
                errorMessage = 'Password is too weak. Please use a stronger password.';
                break;
            default:
                errorMessage = `Error creating account: ${error.message}`;
        }
        showMessage(errorMessage, 'signUpMessage');
    }
});

const signIn = document.getElementById('submitSignIn');
signIn.addEventListener('click', async (event) => {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
        showMessage('Please enter both email and password', 'signInMessage');
        return;
    }

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        showMessage('Login successful', 'signInMessage');
        
        localStorage.setItem('loggedInUserId', userCredential.user.uid);
        
        setTimeout(() => {
            window.location.href = 'homepage.html';
        }, 1500);

    } catch (error) {
        console.error("Error during sign in:", error);
        let errorMessage = 'Unable to sign in';
        
        switch (error.code) {
            case 'auth/invalid-credential':
                errorMessage = 'Incorrect email or password';
                break;
            case 'auth/user-disabled':
                errorMessage = 'This account has been disabled';
                break;
            case 'auth/user-not-found':
                errorMessage = 'No account exists with this email';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Invalid email address format';
                break;
            default:
                errorMessage = 'Error signing in. Please try again.';
        }
        showMessage(errorMessage, 'signInMessage');
    }
});