// /********************************************************************************
// * BTI325 – Assignment 05
// *
// * I declare that this assignment is my own work in accordance with Seneca's
// * Academic Integrity Policy:
// *
// * https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
// *
// * Name: Janvi Parimal Patel   Student ID: 151727229  Date: 13th November 2024
// * Published URL:
// *******************************************************************************/






require('pg');

const express = require('express');
const Sequelize = require('sequelize');

// // set up sequelize to point to our postgres database
let sequelize = new Sequelize('neondb', 'neondb_owner', 'XVK1piD5wWSI', {
  host: 'ep-divine-cherry-a5hbhbw0-pooler.us-east-2.aws.neon.tech',
  dialect: 'postgres',
  port: 5432,
  dialectOptions: {
    ssl: { rejectUnauthorized: false },
  },
});
const Project = sequelize.define('Project', {
  title: Sequelize.STRING,
  description: Sequelize.TEXT,
});
// const Sector = sequelize.define('Sector', {
//   id: {
//     type: Sequelize.INTEGER,
//     primaryKey: true,
//     autoIncrement: true,
//   },
//   sector_name: {
//     type: Sequelize.STRING,
//   },
// }, {
//   timestamps: false, // Disables createdAt and updatedAt fields
// });

// Define a "Project" model

// const Project = sequelize.define('Project', {
//   title: Sequelize.STRING,
//   description: Sequelize.TEXT,
// });

// synchronize the Database with our models and automatically add the
// table if it does not exist

sequelize.sync().then(() => {
  // create a new "Project" and add it to the database
  Project.create({
    title: 'Project1',
    description: 'First Project',
  })
    .then((project) => {
      // you can now access the newly created Project via the variable project
      console.log('success!');
    })
    .catch((error) => {
      console.log('something went wrong!');
    });
});
const path = require('path'); // to help with file paths
const projectData = require("./modules/projects"); // Make sure this points to the correct module
const { deleteProject, getProjectById, getAllSectors, editProject } = require('./modules/projects');
//const projects = require('./models/projects');
//const router = express.Router();

const app = express(); 
const HTTP_PORT = process.env.PORT || 8080; 

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Middleware to parse URL-encoded data (form submissions)
app.use(express.urlencoded({ extended: true }));

// Initialize the project data
projectData.initialize();

// Start the server
app.listen(HTTP_PORT, () => {
    console.log(`Server is running on http://localhost:${HTTP_PORT}`);
});

// Serve home page
app.get('/', (req, res) => {
    res.render('home');
});

// Serve about page
app.get('/about', (req, res) => {
    res.render('about');
});

// Get all projects or filter by sector if 'sector' query parameter is present
app.get('/solutions/projects', (req, res) => {
    const sector = req.query.sector;

    if (sector) {
        // Filter projects by sector
        projectData.getProjectsBySector(sector)
            .then(projects => {
                if (projects.length > 0) {
                    // Render the projects.ejs view with the filtered projects data
                    res.render('projects', { projects: projects, sector: sector });
                } else {
                    // Render 404 with a message when no projects are found for the specified sector
                    res.status(404).render('404', { message: `No projects found for sector: ${sector}` });
                }
            })
            .catch(error => {
                res.status(404).render('404', { message: `Error fetching projects for sector: ${sector}.` });
            });
    } else {
        // Return all projects
        projectData.getAllProjects()
            .then(projects => {
                res.render('projects', { projects: projects, sector: null });
            })
            .catch(error => {
                res.status(500).send(`Error fetching all projects: ${error}`);
            });
    }
});

// Get a specific project by ID
app.get('/solutions/projects/:id', (req, res) => {
    const projectId = req.params.id;
    
    projectData.getProjectById(projectId)
        .then(project => {
            if (project) {
                // Render the project.ejs view with the specific project data
                res.render('project', { project: project });
            } else {
                // Render 404 with a message when the project ID is not found
                res.status(404).render('404', { message: `unable to find requested project` });
            }
        })
        .catch(error => {
            res.status(404).render('404', { message: `unable to find requested project` });
        });
});

// GET route to display the Add Project form
app.get('/solutions/addProject', (req, res) => {
    // Fetch all sectors to display in the dropdown
    projectData.getAllSectors()
        .then(sectors => {
            res.render('addProject', { sectors: sectors });
        })
        .catch(err => {
            res.status(500).render('500', { message: `Unable to load sectors: ${err}` });
        });
});

//new route to handle the GET request to delete a project:
app.get('/solutions/deleteProject/:id', (req, res) => {
    const projectId = req.params.id;
  
    deleteProject(projectId)
      .then(() => {
        res.redirect('/solutions/projects');
      })
      .catch(err => {
        res.render("500", { message: `I'm sorry, but we have encountered the following error: ${err}` });
      });
  });
  

// POST route to handle the form submission for adding a project
app.post('/solutions/addProject', (req, res) => {
    const projectDataFromForm = req.body; // Get the form data
    
    // Add the new project to the database
    projectData.addProject(projectDataFromForm)
        .then(() => {
            res.redirect('/solutions/projects'); // Redirect to the projects list page after successful submission
        })
        .catch(err => {
            res.status(500).render('500', { message: `Unable to add project: ${err}` });
        });
});

/////anishaaa
// Route to render the Add Project form
app.get('/solutions/addProject', async (req, res) => {
  try {
    const sectors = await projects.getAllSectors();
    res.render('addProject', { sectors });
  } catch (err) {
    res.render('500', { message: `I'm sorry, but we have encountered the following error: ${err} `});
  }
});

app.get('/solutions/editProject/:id', async (req, res) => {
    try {
      const projectId = req.params.id;
      
      // Fetch project by ID and all sectors
      const projectData = await getProjectById(projectId);
      const sectorData = await getAllSectors();
  
      // Render the editProject view with project and sectors data
      res.render('editProject', { sectors: sectorData, project: projectData });
    } catch (err) {
      // If there is an error fetching the project or sectors, render the 404 page
      res.status(404).render('404', { message: err.message });
    }
});

// Route for POST request to handle form submission and update the project
app.post('/solutions/editProject', async (req, res) => {
    try {
      const projectData = req.body; // Contains form data
      const projectId = req.body.id; // Project ID from the hidden field in the form
  
      // Call editProject function to update the project
      await editProject(projectId, projectData);
  
      // Redirect to the projects page after successful update
      res.redirect('/solutions/projects');
    } catch (err) {
      // If there's an error, render the 500 page
      res.render('500', { message: `I'm sorry, but we have encountered the following error: ${err.message}` });
    }
});

// Route to delete a project
app.get('/solutions/deleteProject/:id', async (req, res) => {
  const projectId = req.params.id; // Get the project ID from the URL parameter
  //console.log("Delete request received for project ID:", projectId);
    try {
      
  
      // Call the deleteProject function to remove the project from the database
      await projectData.deleteProject(projectId);
  
      // After successfully deleting, redirect to the projects list page
      res.redirect('/solutions/projects');
    } catch (err) {
      console.error(`Error deleting project: ${err.message}`);
      // If there was an error, render the 500 page with the error message
      res.render('500', { message: `I'm sorry, but we have encountered the following error: ${err.message}` });
    }
  });

  
  //module.exports = router;
// Catch-all for undefined routes
app.use((req, res) => {
    res.status(404).render('404', { message: "Sorry, we're unable to find what you're looking for." });
});







