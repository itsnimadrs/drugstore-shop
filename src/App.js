import { Toaster } from "react-hot-toast";
import AppRoutes from "./Routes/Routes";

const App = () => {
  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            fontFamily: "Vazirmatn, sans-serif",
            direction: "rtl",
          },
        }}
      />
    </>
  );
};

export default App;
