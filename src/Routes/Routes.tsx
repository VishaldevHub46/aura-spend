import { createBrowserRouter } from "react-router";
import  MainLayout  from "../layouts/MainLayout"
import Home from "../Pages/Home"
import About from "../Pages/About";




export const routes= createBrowserRouter([
    {
        path:'/',
        element: <MainLayout />,
        children:[{
            path: '/',
            element:<Home />
        },
        {
            path:'/about',
            element:<About/>
        }
             
        ]}
    
       

])


