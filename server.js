// /********************************************************************************
// * BTI325 – Assignment 04
// *
// * I declare that this assignment is my own work in accordance with Seneca's
// * Academic Integrity Policy:
// *
// * https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
// *
// * Name: Janvi Parimal Patel   Student ID: 151727229  Date: 1st November 2024
// *
// *******************************************************************************/




const express = require('express'); 
const path = require('path'); // to help with file paths
const projectData = require("./modules/projects");

const app = express(); 
const HTTP_PORT = process.env.PORT || 8080; 
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('views', __dirname + '/views');

// Serve static files from the 'public' folder
// app.use(express.static('public'));
app.use(express.static(path.join(__dirname, 'public')));

projectData.initialize();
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
        projectData.getProjectBySector(sector)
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

// Catch-all for undefined routes
app.use((req, res) => {
    res.status(404).render('404', { message: "Sorry, we're unable to find what you're looking for." });
});










