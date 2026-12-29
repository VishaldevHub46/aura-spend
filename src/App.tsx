import { RouterProvider } from "react-router";
import { AppSessionProvider } from "./context/AppSessionContext";
import { routes } from "./Routes/Routes";

const App = () => {
  return (
    <AppSessionProvider>
      <RouterProvider router={routes} />
    </AppSessionProvider>
  );
};

export default App;
