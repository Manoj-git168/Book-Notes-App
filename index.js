import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import axios from "axios";
import env from "dotenv";

const app=express();
const port=3000;
env.config();


const db = new pg.Client({
  user=process.env.DB_USER,
  host=process.env.DB_HOST,
  database=process.env.DB_NAME,
  password=process.env.DB_PASSWORD,
  port=process.env.DB_PORT,
});

db.connect();

app.use(bodyParser.urlencoded({extended:true}));
app.use(express.static("public"));

app.set("view engine", "ejs");




app.get("/",async(req,res)=>{
    try{
      const result=await db.query("SELECT * FROM books ORDER BY id ASC");
      const books=[];
      for(let book of result.rows){
        let coverUrl=`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`;
        book.cover=coverUrl;
        books.push(book);
      }
      res.render("index",{
        books:books,
      });
    }catch(err){
      console.log(err);
    }
});


app.get("/sort/:type", async (req, res) => {

  const type = req.params.type;

  let query;

  if (type === "rating") {
    query = "SELECT * FROM books ORDER BY rating DESC";
  }

  else if (type === "title") {
    query = "SELECT * FROM books ORDER BY title ASC";
  }

  else {
    query = "SELECT * FROM books ORDER BY id DESC";
  }

  const result = await db.query(query);

  const books=[];

  for (let book of result.rows) {
    book.cover =
      `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`;

    books.push(book);
  }

  res.render("index.ejs", {
    books: result.rows,
  });

});

app.get("/edit/:id",async(req,res)=>{
  const id=req.params.id;
  const result=await db.query("SELECT * FROM books WHERE id=$1",[id])
  res.render("edit.ejs",{
    books:result.rows[0],
  });
});

app.post("/update",async(req,res)=>{
  const id = req.body.id;
  const title = req.body.title;
  const author = req.body.author;
  const isbn = req.body.isbn;
  const rating = req.body.rating;
  const review = req.body.review;
  try{
    await db.query(
      `UPDATE books
       SET title = $1,
           author = $2,
           isbn = $3,
           rating = $4,
           review = $5
       WHERE id = $6`,
      [title, author, isbn, rating, review, id]
    );
    res.redirect("/");
                    
  }catch(err){
    console.log(err);
  }

});

app.post("/delete", async (req, res) => {

  const id = req.body.id;

  try {

    await db.query(
      "DELETE FROM books WHERE id = $1",
      [id]
    );

    res.redirect("/");

  } catch (err) {

    console.log(err);

  }

});

app.post("/add",async(req,res)=>{
  const title = req.body.title;
  const author = req.body.author;
  const isbn = req.body.isbn;
  const rating = req.body.rating;
  const review = req.body.review;

  try{
    await db.query("INSERT INTO books (title,author,isbn,rating,review) VALUES ($1,$2,$3,$4,$5)",[title, author, isbn, rating, review]);
    res.redirect("/");
  }catch(err){
    console.log(err);
  }
});


app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});