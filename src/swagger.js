import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Auth API Documentation",
      version: "1.0.0",
      description: "Express.js Authentication Endpoints with Swagger",
    },
    servers: [
      {
        url: process.env.BASE_URL || `http://localhost:${process.env.PORT || 4000}`, // Apna port number yahan check kar lein
        description: "Local Development Server",
      },
    ],
    // Cookie / Bearer Token Security Define Karna (/get-me route ke liye)
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token", // Apne cookie ka exact naam yahan likhein
        },
      },
    },
  },
  // Batayein ki route files kahan rakhi hain
   apis: ["./src/routes/*.js"], 
};

const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;
