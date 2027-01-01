import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Status from "./pages/Status";
import Announcements from "./pages/Announcements";
import Faq from "./pages/Faq";
import Links from "./pages/Links";
import About from "./pages/About";
import History from "./pages/History";
import Rankings from "./pages/Rankings";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="status" element={<Status />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="faq" element={<Faq />} />
        <Route path="history" element={<History />} />
        <Route path="rankings" element={<Rankings />} />
        <Route path="more" element={<Links />} />
        <Route path="links" element={<Links />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}