import { createBrowserRouter } from "react-router";
import Landing      from "./components/Landing";
import Canvas       from "./components/Canvas";
import Upload       from "./components/Upload";
import Dashboard    from "./components/Dashboard";
import Architecture from "./components/Architecture";
import WordCanvas   from "./components/WordCanvas";

export const router = createBrowserRouter([
  { path: "/",             Component: Landing      },
  { path: "/canvas",       Component: Canvas       },
  { path: "/word",         Component: WordCanvas   },
  { path: "/upload",       Component: Upload       },
  { path: "/dashboard",    Component: Dashboard    },
  { path: "/architecture", Component: Architecture },
]);
