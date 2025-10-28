// import required modules
const express= require('express');
const cors= require('cors');
const mysql= require('mysql2');
require('dotenv').config();

//create express application
const app=express();
const PORT= process.env.PORT|| 5001;

//Middleware - there are functions that process requests before they reach our routes
app.use(cors()); //allos react app to communicate with this server
app.use(express.json()); //parses json data from requests

//create mysql database connection
const db=mysql.createConnection({
    host:process.env.DB_HOST || 'localhost',
    user:process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'universitydb'
});

//connect to MYSQL database
db.connect((err)=>{
    if(err){
        console.error('Database connection error: ',err.message);

    } else {
        console.log('Connect to MYSQL database');
    }
});

//SINGUP ROUTE- Handles user registration
app.post('/api/auth/signup', (req, res)=> {
    //extract data from request body
    // Add this debug log:
    console.log('Received signup data:', JSON.stringify(req.body, null, 2));
    const {name, email, phone, password, role, stud_staff_Id}= req.body;
 // Also log the specific ID value:
    console.log('stud_staff_Id value:', stud_staff_Id);
    console.log('stud_staff_Id type:', typeof stud_staff_Id);
    //validate required fields
    if(!name || !email || !password || !role || !stud_staff_Id){
        return res.status(400).json({error: 'please fill all fields'});
    }

    // check if email already exists
    const checkEmailQuery= 'SELECT * FROM users WHERE email = ?';
    db.query(checkEmailQuery, [email], (err, results) =>{
        if(err){
            console.error('Database error: ', err);
        }
        if(results.length>0){
            return res.status(409).json({error: 'Email already exists'});
        }

        //Insert new user into database
        const insertUserQuery =` INSERT INTO users (name,email,password,phone,memberId,role,created_at)
                                  VALUES(?,?,?,?,?,?,NOW())`;
        db.query(insertUserQuery, [name, email, password, phone, stud_staff_Id, role ], (err, results) =>{
            if(err){
                console.error('Database error: ', err);
                return res.status(500).json({error: 'Failed to create user'});
            }

            // sucess response
            res.status(201).json({message: 'User registered sucessfully!', userId: results.insertId});
        });
    });
});

// LOGIN ROUTE- Handles user authentication
app.post('/api/auth/login', (req,res) =>{
    const {email, password} = req.body;

    //validate input
    if(!email || !password){
         return res.status(400).json({error: 'Email and password are required'});
    }

    //check if user exists and password matches
    const loginQuery ='SELECT user_id, name, email, phone, memberId, role FROM users WHERE email = ? AND password = ?';
         db.query(loginQuery, [email, password], (err, results) =>{
            if(err){
                console.error('Database error: ',err);
                return res.status(500).json({error: 'Database error'});
            }

            if(results.length ===0){
                return res.status(401).json({error: 'Invalid email or password'});
            }

            // successful login
            const user = results[0];
            res.json({
                message: 'Login sucessfull',
                user: {
                       id: user.memberId,
                    name: user.name,
                    email:user.email,
                    role: user.role
                }
            });
         });
        
});
 app.listen(PORT, ()=>{
            console.log(`Server is running on port ${PORT}`);
         });