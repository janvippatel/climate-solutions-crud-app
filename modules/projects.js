const projectData = require("../data/projectData");
const sectorData = require("../data/sectorData");
//creating a variable and initialising it to an empty array
let projects=[];


//WITH PROMISES////////
function initialize(){
    return new Promise((resolve,reject)=>{
        try{
            projectData.forEach(project=>{
                //finding corresponding sector with help of sector_id
                const sector=sectorData.find(sector=>sector.id===project.sector_id);
        
                
                
                    projects.push({
                        ...project, //cpoies all existing project properties
                        sector:sector.sector_name //adding sector property
                    });
                
            });
            resolve();

        }catch(error){
            reject("Error initializing projects: ${error.message}");
        }

    });
}

function getAllProjects() {
    return new Promise((resolve, reject) => {
        if (projects.length > 0) {
          resolve(projects);
        } else {
          reject("No projects available. initialize must be called first.");
        }
    });
}

function getProjectById(projectId){
    return new Promise((resolve, reject) => {
        const project = projects.find(proj => proj.id == projectId);
        if (project) {
          resolve(project);
        } else {
          reject(`Can't find requested project with ID: ${projectId}`);
        }
    });
}

function getProjectBySector(sector){
    return new Promise((resolve,reject)=>{
        const filter_project=projects.filter(proj=>
            proj.sector.includes(sector)
        );
        if(filter_project.length>0){
            resolve(filter_project);
        }
        else{
            reject(`Can't find projects for the sector: ${sector}`);
        }
    });
}

// Export functions as a module
module.exports = { initialize, getAllProjects, getProjectById, getProjectBySector };