# Culture Clash: Turkey vs Spain

A browser quiz about daily life, food, traditions and manners in Turkey and Spain. Read the question, choose the country, and learn the story behind the answer.

**[Play it here](https://aziz-berkan-culture-clash.netlify.app/)**

![A question about Ayran with two answers, Turkey and Spain](screenshots/question.png)

## What is in the game

- 42 questions in three levels: 14 easy, 14 medium and 14 hard
- An explanation and a real-life example after each answer
- A player profile that keeps your best and last score
- Sounds and animations, with a mute button

## Run it

There is nothing to install. Open `index.html` in a browser, or use Docker:

```bash
docker build -t culture-clash .
docker run -p 8080:80 culture-clash
```

Then open http://localhost:8080.

## How it is built

Plain HTML, CSS and JavaScript. The questions are in `questions.js` and the game is in `app.js`.

Profiles are saved only in your own browser and the password is not encrypted, so do not use a real password.

## About

Built by Aziz Berkan Hoşgül with AI-supported development, as part of the Upschool Future Talent Program.
