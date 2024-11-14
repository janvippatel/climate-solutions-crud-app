require('dotenv').config();

require('pg');
const Sequelize = require('sequelize');

const sequelize = new Sequelize(
  process.env.PGDATABASE, // Database name
  process.env.PGUSER,     // Database user
  process.env.PGPASSWORD, // Database password
  {
      host: process.env.PGHOST,
      dialect: 'postgres',
      port: process.env.PGPORT || 5432,
      dialectOptions: {
          ssl: {
              require: true, 
              rejectUnauthorized: false
              
          },
          sslmode: 'require'
      }
    
  }
);


const Sector = sequelize.define('Sector', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  sector_name: {
    type: Sequelize.STRING,
  },
}, {
  timestamps: false, // Disables createdAt and updatedAt fields
});



const Project = sequelize.define('Project', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: Sequelize.STRING,
  },
  feature_img_url: {
    type: Sequelize.STRING,
  },
  summary_short: {
    type: Sequelize.TEXT,
  },
  intro_short: {
    type: Sequelize.TEXT,
  },
  impact: {
    type: Sequelize.TEXT,
  },
  original_source_url: {
    type: Sequelize.STRING,
  },
}, {
  timestamps: false, // Disables createdAt and updatedAt fields
});






Project.belongsTo(Sector, { foreignKey: 'sector_id' });



function initialize() {
  return sequelize.sync()  
    .then(() => {
      return Promise.resolve();
    })
    .catch((error) => {
      return Promise.reject("Unable to initialize database: " + error);
    });
}





function getAllProjects() {
  return Project.findAll({
    include: [Sector],  
  })
  .then((projects) => {
    return Promise.resolve(projects);
  })
  .catch((error) => {
    return Promise.reject("Unable to find all projects: " + error);
  });
}



function getProjectById(projectId) {
  return Project.findAll({
    where: {
      id: projectId
    },
    include: [Sector]  
  })
  .then((projects) => {
    if (projects.length > 0) {
      return Promise.resolve(projects[0]);  
    } else {
      return Promise.reject("Unable to find requested project");
    }
  })
  .catch((error) => {
    return Promise.reject("Unable to find requested project: " + error);
  });
}




function getProjectsBySector(sector) {
  return Project.findAll({
    include: [Sector],
    where: {
      '$Sector.sector_name$': {
        [Sequelize.Op.iLike]: `%${sector}%`  
      }
    }
  })
  .then((projects) => {
    if (projects.length > 0) {
      return Promise.resolve(projects);  
    } else {
      return Promise.reject("Unable to find requested projects");
    }
  })
  .catch((error) => {
    return Promise.reject("Unable to find requested projects: " + error);
  });
}

function getAllSectors() {
  return Sector.findAll()
    .then(sectors => {
      return sectors; 
    })
    .catch(err => {
      throw err; 
    });
}


function addProject(projectData) {
  return Project.create({
    title: projectData.title,
    feature_img_url: projectData.feature_img_url,
    sector_id: projectData.sector_id,
    intro_short: projectData.intro_short,
    summary_short: projectData.summary_short,
    impact: projectData.impact,
    original_source_url: projectData.original_source_url,
  })
    .then(() => {
      return; 
    })
    .catch(err => {
      throw new Error(err.errors[0].message); 
    });
}


// Function to edit an existing project
function editProject(id, projectData) {
  return new Promise((resolve, reject) => {
    Project.update(projectData, { where: { id } })
      .then(([affectedRows]) => {
        if (affectedRows > 0) resolve();
        else reject("Project not updated");
      })
      .catch(err => reject(err.errors[0].message));
  });
}


// Function to delete a project by its ID
function deleteProject(id) {
  return new Promise((resolve, reject) => {
    Project.destroy({
      where: { id }
    })
    .then(() => resolve())
    .catch(err => reject(err.errors[0].message));
  });
}



module.exports = { 
  editProject,
  addProject, 
  getAllSectors, 
  getAllProjects, 
  getProjectById, 
  getProjectsBySector, 
  initialize ,
  deleteProject
};



sequelize.sync({ force: false })
  .then(() => console.log("Database & tables created!"))
  .catch(error => console.log("Error creating database:", error));
