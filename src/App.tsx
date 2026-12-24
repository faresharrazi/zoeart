import { Fragment, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoadingState } from "@/components/PageLayout";
import { PageDataProvider } from "@/contexts/PageDataContext";
import PageViewTracker from "@/components/PageViewTracker";
import Index from "./pages/Index";
import Events from "./pages/Events";
import People from "./pages/People";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Collection from "./pages/Collection";
import ArtworkDetail from "./pages/ArtworkDetail";
import EventDetail from "./pages/EventDetail";
import PersonDetail from "./pages/PersonDetail";
import NotFound from "./pages/NotFound";
import { EVENT_TYPE_LIST, EVENT_TYPES } from "./lib/events";
import { PERSON_TYPE_LIST, PERSON_TYPES } from "./lib/people";

// The admin panel (rich text editor, drag and drop...) is loaded only when
// someone opens /admin, so visitors don't download it.
const Admin = lazy(() => import("./pages/Admin"));

const App = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <BrowserRouter>
      <PageDataProvider>
        <PageViewTracker />
        <Routes>
          <Route path="/" element={<Index />} />
          {/* /exhibitions, /conferences, /workshops and their detail pages.
              The keys start each page afresh when going from one to another */}
          {EVENT_TYPE_LIST.map((type) => {
            const { section, detailPath } = EVENT_TYPES[type];
            return (
              <Fragment key={type}>
                <Route
                  path={`/${section}`}
                  element={<Events key={type} type={type} />}
                />
                <Route
                  path={`${detailPath}/:slug`}
                  element={<EventDetail key={type} type={type} />}
                />
              </Fragment>
            );
          })}
          {/* /artists, /board and their detail pages */}
          {PERSON_TYPE_LIST.map((type) => {
            const { section, detailPath } = PERSON_TYPES[type];
            return (
              <Fragment key={type}>
                <Route
                  path={`/${section}`}
                  element={<People key={type} type={type} />}
                />
                <Route
                  path={`${detailPath}/:slug`}
                  element={<PersonDetail key={type} type={type} />}
                />
              </Fragment>
            );
          })}
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/artwork/:slug" element={<ArtworkDetail />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<LoadingState label="Loading admin…" />}>
                <Admin />
              </Suspense>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageDataProvider>
    </BrowserRouter>
  </TooltipProvider>
);

export default App;
