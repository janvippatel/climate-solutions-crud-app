



module.exports = {

  content: [
    `./views/**/*.ejs` // Now looking for EJS files in the views directory
],


  theme: {
    extend: {},
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('daisyui'),
  ],
  daisyui: {
    themes: ["cupcake"] // You can specify any theme you like or stick with "dim"
  },
}

