// const express = require('express');
// const cors = require('cors'); // Cross-Origin Resource Sharing
// const { v4: uuidv4 } = require('uuid'); 
// const bodyParser = require('body-parser'); // Express Middleware
// const Stripe = require('stripe'); 

import express from "express";
import cors from "cors";

import Stripe from "stripe";
import multer from "multer"

import { v4 as uuidv4 } from "uuid";
import bodyParser from "body-parser";

import path from "path"; 
import fs from 'fs'
import { fileURLToPath } from "url";

const app = express(); 
const PORT = 5000; 

const filepath = fileURLToPath(import.meta.url); //"D:\Study\reactjsbatch1\part23bootstrapproject\expressapi\server.js"
const dirname = path.dirname(filepath);
// console.log(import.meta.url);
// console.log(filepath);
// console.log(dirname);

app.use(cors()); 
app.use(bodyParser.json());

const stripe = new Stripe("sk_test_51SGLJ2HGdwMd0e5RZfFuhBygtvfTNqUEHr37FKOV08FeJ3zsX7hNbtlUGeriGIdZRcdzHPCutBE9pyvbc0cw89Fx00iXUXZPh1")// secret key 

let todos = [
    // { id: 1, title: "Have to go", completed: false },
    // { id: 2, title: "Have to eat", completed: false },
    // { id: 3, title: "Have to shop", completed: false },
    // { id: 4, title: "Have to cook", completed: true },
    // { id: 5, title: "Have to visit", completed: true }
]; 

let aboutUsDatas = {
    whyChooseUs: [
        {
            icon: "fas-solid fa-bolt",
            title: "Fast Delivery",
            desc: "Lorem Ipsum is simply dummy text of the printing and typesetting industry."
        },
        {
            icon: "fas-solid fa-lightbulb",
            title: "Creative Solutions",
            desc: "Lorem Ipsum is simply dummy text of the printing and typesetting industry."
        },
        {
            icon: "fas-regular fa-handshake",
            title: "Client Collaboration",
            desc: "Lorem Ipsum is simply dummy text of the printing and typesetting industry."
        }
    ],
    coreValues: [
        {
            title: "Integrity",
            desc: "Lorem Ipsum is simply dummy text of the printing and typesetting industry."
        },
        {
            title: "Innovation",
            desc: "Lorem Ipsum is simply dummy text of the printing and typesetting industry."
        },
        {
            title: "Customer Focus",
            desc: "Lorem Ipsum is simply dummy text of the printing and typesetting industry."
        },
        {
            title: "Excellence",
            desc: "Lorem Ipsum is simply dummy text of the printing and typesetting industry."
        }
    ]
};

const ClientSayDatas = [
    {
        name: "Myint Mho", 
        role: "CEO, TechSolutions", 
        feedback: "The support team was incredibly responsive...", 
        rating: 3.2, 
        gender: "female", 
        avaterId: 30
    },
     {
        name: "Maung Oo", 
        role: "Director, Blobal Innovations", 
        feedback: "24/7 support that actually responds...", 
        rating: 4.5, 
        gender: "male", 
        avaterId: 45
    }, 
      {
        name: "Cho Lae", 
        role: "MD, Digital Ventures", 
        feedback: "We've worked with many support teams...", 
        rating: 5, 
        gender: "female", 
        avaterId: 65
    }
]

// Aboutus Page 
// http://localhost:5000/api/aboutus 
app.get("/api/aboutus", (req, res) => {
    res.json(aboutUsDatas);
})

app.listen(PORT, () => {
    console.log(`Express Server is running`);
});

// Contact Page
// http://localhost:5000/api/contacts/clientsays
app.get('/api/contacts/clientsays', (req, res) => {
    res.json(ClientSayDatas);
}) 

// http://localhost:5000/api/contacts/formsubmit 
app.post('/api/contacts/formsubmit', (req, res) => {
    const { name, email, message } = req.body;

    if(!name || !email || !message) {
        return res.status(400).json({error: "All fields are required."})
    }

    console.log("Form Datas : ", { name, email, message })
    
    return res.status(200).json({ success: true, message: "Message received!" });
});

// stripe payment gateway integration
app.post('/create-payment-intent', async (req, res) => {
    try {

        const { amount } = req.body;

        // check if amount exists and is valid 
        if (!amount || amount <= 0) {
            return res.status(400).json({ error: "Invalid payment amount" });
        }

        // create paymentIntent 
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // amount in cents *****
            currency: 'usd',
            automatic_payment_methods: {
                enabled: true,
            },
        });

        // Example : 
        // if your grandtotal = $29.99 
        // Stripe expects 2999 (not 29)
        
        return res.status(400).json({
            clientSecret: paymentIntent.client_secret
        })

    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
});


// Config Directory 
const uploaddir = path.join(dirname, "uploads");
console.log(uploaddir); //D:\Study\reactjsbatch1\part23bootstrapproject\expressapi\uploads
if (!fs.existsSync(uploaddir)) fs.mkdirSync(uploaddir);

// multer config 
const storage = multer.diskStorage({
  destination:  (req, file, cb)=> cb(null, uploaddir),
  filename: function (req, file, cb) {
      cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  }
})

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "application/pdf"];

        allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Invalid file type!'));
    }
});

// const upload = multer({ storage: storage })

// bank Transfer // bankslip is uploaded request file name
app.post("/api/payments/bank", upload.single('bankslip'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Bank slip is required" });

    const orderData = {
        id: uuidv4(),

        fullname: req.body.fullname,
        email: req.body.email,
        phone: req.body.phone,
        address: req.body.address,
        city: req.body.city,
        zip: req.body.zip,
        country: req.body.country,
        grandtotal: req.body.grandtotal,
        bankslip: `/uploads/${req.file.filename}`, 

        paymentmethod: "bank", 
        status: "Pending Verification", 
        createdAt: new Date()
    };

    console.log(`New bank Order`, orderData);
    res.json({ message: "Slip uploaded successfully", orderData });

});

// 23BT 

// 6MT 