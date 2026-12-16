# Jargonot 
Jargonot is a mobile web app that makes complex research papers more accessible for students and researchers by allowing users to filter by their interests, summarizing the content of the paper, simplifying the language used in the paper, and letting users save helpful papers.

## Accessing the Website
Visit Jargonot [here](http://107.170.79.187:5173)!


## Product Vision Statement

Jargonot aims to be the primary resource to help students explore new areas of research and understand papers from outside of their field of expertise. 

It will employ a search and filter system, so users can easily find and access papers that match their needs, and a favorite system, so users can easily keep and locate papers they found useful. Users will be able to view the original paper as well as a "de-jargoned" version that simplifies complex language and improves readability for a non-expert. They will also be able to view a summary to quickly determine if the paper fits within their interests. 

## Team Members
Name           | GitHub Username
---------------|----------------------------------------
Kenny Buchanan | [kennybuchanan](https://github.com/kennybuchanan)
Saudha Shaheen | [saudhashaheen](https://github.com/saudhashaheen)
Tim Xu         | [TimXu2006](https://github.com/TimXu2006)
Francois Ni    | [Nip403](https://github.com/nip403)

## Project Origins 
The idea started as a collaboration between [Aditi Adhikari](https://github.com/aditiadhikari05) and [Saudha Shaheen](https://github.com/saudhashaheen) in order to help students access information that is outside of their field of expertise. It seeks to make research easier and more accessible. The original product repository can be found [here](https://github.com/AditiAdhikari05/project-proposal).

## Contributing

Our team uses a feature-branch workflow: developing changes in separate branches and creating a single product through pull requests. 

For further details on our collaboration norms, please refer to [CONTRIBUTING.md](./CONTRIBUTING.md).

## Build & Test

To deploy and test Jargonot locally, first clone this repo:
```
git clone https://github.com/agile-students-fall2026/generic-mern-stack-project-jargonot.git
cd generic-mern-stack-project-jargonot
```

Then, enter the backend:
```
cd back-end
```

For backend deployment, you need to set up your .env file:
1. Duplicate the `.env.example` file located in the `back-end` folder, and rename it to `.env`. For graders, please skip all below and use the `.env` file we provide in our team channel.
2. Set up your Mockaroo account.
    - Create a Mockaroo account if you haven't already.
    - Open [our shared schema](https://mockaroo.com/befa3120) and clone/save it to your account.
    - Create a Mock API endpoint called jargonot_research_articles and add this:
    ```
    schema "Jargonot Research Articles"
    generate 20
    ```
    - You can check your `MOCKAROO_API_KEY` and `MOCKAROO_API_URL` on your API page.
3. Connect to our MongoDB database for `MONGODB_URI`. For security, please contact our team directly for more details.
4. Log in to [OpenAI API Platform](https://platform.openai.com/api-keys). Click on "Create new secret key" to generate a new API key, and paste it as `OPENAI_API_KEY`.
5. Open a terminal. Execute:
    ```
    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    ```
    to generate a JWT secret key. Paste it into `JWT_SECRET`.

From the project root directory, with your Docker Desktop active, execute:
```
docker compose up --build
```
To build and run an up-to-date version image of the website.

### Testing
From the `back-end` directory, run `npm run test` to perform unit tests.
From the `back-end` or `front-end` directory, run `npm run lint` to perform linting tests.

## Resources
[arXiv Computing Research Repository](https://info.arxiv.org/help/cs/index.html).
