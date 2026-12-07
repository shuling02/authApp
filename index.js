
/* EXPRESS SETUP */

const express = require('express');
const connectEnsureLogin = require('connect-ensure-login');
const app = express();

/* MONGOOSE SETUP */

const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/authApp')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.log('MongoDB connection error:', err));

app.use(express.static(__dirname));

const bodyParser = require('body-parser');


const expressSession = require('express-session')({
    secret: 'secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 60000
    }
});


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(expressSession);

/* PASSPORT SETUP */

const passport = require('passport');

app.use(passport.initialize());
app.use(passport.session());


/* MONGOOSE USER MODEL */

const passportLocalMongoose = require('passport-local-mongoose').default;

const Schema = mongoose.Schema;

const UserDetail = new Schema({
    username: String,
    password: String
});

UserDetail.plugin(passportLocalMongoose);

const UserDetails = mongoose.model('userInfo', UserDetail, 'userInfo');


/* PASSPORT LOCAL AUTHENTICATION */

passport.use(UserDetails.createStrategy());

passport.serializeUser(UserDetails.serializeUser());
passport.deserializeUser(UserDetails.deserializeUser());


/* ROUTES */

// Login route
app.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.redirect('/login?info=' + info);
        }

        req.logIn(user, function(err) {
            if (err) {
                return next(err);
            }

            return res.redirect('/');
        });
    })(req, res, next);
});

// Display login page
app.get('/login', (req, res) => {
    res.sendFile('html/login.html', { root: __dirname });
});

// Protected home page
app.get('/', connectEnsureLogin.ensureLoggedIn(),
    (req, res) => {
        res.sendFile('html/index.html', { root: __dirname });
    }
);

// Protected private page
app.get('/private', connectEnsureLogin.ensureLoggedIn(),
    (req, res) => {
        res.sendFile('html/private.html', { root: __dirname });
    }
);

// Return user information
app.get('/user', connectEnsureLogin.ensureLoggedIn(),
    (req, res) => {
        res.send({ user: req.user });
    }
);

// Logout
app.get('/logout', (req, res, next) => {
    req.logout(function(err) {
        if (err) {
            return next(err);
        }

        res.sendFile('html/logout.html', { root: __dirname });
    });
});


/* REGISTER SOME USERS */

//UserDetails.register({ username: 'paul', active: false }, 'paul');
//UserDetails.register({ username: 'joy', active: false }, 'joy');
//UserDetails.register({ username: 'ray', active: false }, 'ray');


const port = process.env.PORT || 3000;

app.listen(port, () => console.log('App listening on port ' + port));
