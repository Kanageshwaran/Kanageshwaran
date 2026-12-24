import { Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";

import { Homepage } from "./pages/Homepage";
import { AboutPage } from "./pages/AboutPage";
import { AcademicWorkPage } from "./pages/AcademicWorkPage";
import { SubjectPage } from "./pages/SubjectPage";
import { CoursePage } from "./pages/CoursePage";
import { SettingsPage } from "./pages/SettingsPage";
import { ActivitiesPage } from "./pages/ActivitiesPage";
import { ActivityPage } from "./pages/ActivityPage";
import { ContactPage } from "./pages/ContactPage";


import { Cisp300 } from "./courses/cisp300/Cisp300";
import { Cisp310 } from "./courses/cisp310/Cisp310";
import { Cisp360 } from "./courses/cisp360/Cisp360";
import { Cisp401 } from "./courses/cisp401/Cisp401";

import { Cisp430 } from "./courses/cisp430/Cisp430";

import { Cisp440 } from "./courses/cisp440/Cisp440";

import { Csc60 } from "./courses/csc60/Csc60";

import { Csc130 } from "./courses/csc130/Csc130";

import { Csc131 } from "./courses/csc131/Csc131";

import { Csc133 } from "./courses/csc133/Csc133";

import { Csc134 } from "./courses/csc134/Csc134";

import { Csc135 } from "./courses/csc135/Csc135";

import { Csc137 } from "./courses/csc137/Csc137";

import { Csc138 } from "./courses/csc138/Csc138";

import { Csc139 } from "./courses/csc139/Csc139";

import { Csc148 } from "./courses/csc148/Csc148";

import { Csc154 } from "./courses/csc154/Csc154";

import { Csc163 } from "./courses/csc163/Csc163";

import { Csc192 } from "./courses/csc192/Csc192";

import { Csc193a } from "./courses/csc193a/Csc193a";

import { Stat300 } from "./courses/stat300/Stat300";

import { Stat50 } from "./courses/stat50/Stat50";

import { Math372 } from "./courses/math372/Math372";

import { Math400 } from "./courses/math400/Math400";

import { Math401 } from "./courses/math401/Math401";

import { Math402 } from "./courses/math402/Math402";

import { Math410 } from "./courses/math410/Math410";

import { Math420 } from "./courses/math420/Math420";

import { Esl315 } from "./courses/esl315/Esl315";

import { Esl55 } from "./courses/esl55/Esl55";

import { Esl325 } from "./courses/esl325/Esl325";

import { Esl350 } from "./courses/esl350/Esl350";

import { Eslw340 } from "./courses/eslw340/Eslw340";

import { Phys310 } from "./courses/phys310/Phys310";

import { Phys350 } from "./courses/phys350/Phys350";

import { Phys410 } from "./courses/phys410/Phys410";

import { Chem310 } from "./courses/chem310/Chem310";

import { Chem400 } from "./courses/chem400/Chem400";

import { Comm301 } from "./courses/comm301/Comm301";

import { Comm311 } from "./courses/comm311/Comm311";

import { Comm321 } from "./courses/comm321/Comm321";

import { Comm325 } from "./courses/comm325/Comm325";

import { Artph300 } from "./courses/artph300/Artph300";

import { Artnm328 } from "./courses/artnm328/Artnm328";

import { Artph360 } from "./courses/artph360/Artph360";

function AppShell() {
  const location = useLocation();

  // Disable background only on Settings page
  const noBackground = location.pathname.startsWith("/settings");

  return (
    <div
      className={`min-h-screen flex flex-col ${
        noBackground ? "" : "app-background"
      }`}
    >
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/academic-work" element={<AcademicWorkPage />} />
          <Route path="/subject/:subjectId" element={<SubjectPage />} />
          <Route path="/course/cisp300" element={<Cisp300 />} />
          <Route path="/course/cisp300/assignment/:assignmentSlug" element={<Cisp300 />} />
          <Route path="/course/cisp310" element={<Cisp310 />} />
          <Route path="/course/cisp310/assignment/:assignmentSlug" element={<Cisp310 />} />
          <Route path="/course/cisp360" element={<Cisp360 />} />
          <Route path="/course/cisp360/assignment/:assignmentSlug" element={<Cisp360 />} />
          <Route path="/course/cisp401" element={<Cisp401 />} />
          <Route path="/course/cisp401/assignment/:assignmentSlug" element={<Cisp401 />} />
          <Route path="/course/cisp430" element={<Cisp430 />} />
          <Route path="/course/cisp430/assignment/:assignmentSlug" element={<Cisp430 />} />
          <Route path="/course/cisp440" element={<Cisp440 />} />
          <Route path="/course/cisp440/assignment/:assignmentSlug" element={<Cisp440 />} />
          <Route path="/course/csc60" element={<Csc60 />} />
          <Route path="/course/csc60/assignment/:assignmentSlug" element={<Csc60 />} />
          <Route path="/course/csc130" element={<Csc130 />} />
          <Route path="/course/csc130/assignment/:assignmentSlug" element={<Csc130 />} />
          <Route path="/course/csc131" element={<Csc131 />} />
          <Route path="/course/csc131/assignment/:assignmentSlug" element={<Csc131 />} />
          <Route path="/course/csc133" element={<Csc133 />} />
          <Route path="/course/csc133/assignment/:assignmentSlug" element={<Csc133 />} />
          <Route path="/course/csc134" element={<Csc134 />} />
          <Route path="/course/csc134/assignment/:assignmentSlug" element={<Csc134 />} />
          <Route path="/course/csc135" element={<Csc135 />} />
          <Route path="/course/csc135/assignment/:assignmentSlug" element={<Csc135 />} />
          <Route path="/course/csc137" element={<Csc137 />} />
          <Route path="/course/csc137/assignment/:assignmentSlug" element={<Csc137 />} />
          <Route path="/course/csc138" element={<Csc138 />} />
          <Route path="/course/csc138/assignment/:assignmentSlug" element={<Csc138 />} />
          <Route path="/course/csc139" element={<Csc139 />} />
          <Route path="/course/csc139/assignment/:assignmentSlug" element={<Csc139 />} />
          <Route path="/course/csc148" element={<Csc148 />} />
          <Route path="/course/csc148/assignment/:assignmentSlug" element={<Csc148 />} />
          <Route path="/course/csc154" element={<Csc154 />} />
          <Route path="/course/csc154/assignment/:assignmentSlug" element={<Csc154 />} />
          <Route path="/course/csc163" element={<Csc163 />} />
          <Route path="/course/csc163/assignment/:assignmentSlug" element={<Csc163 />} />
          <Route path="/course/csc192" element={<Csc192 />} />
          <Route path="/course/csc192/assignment/:assignmentSlug" element={<Csc192 />} />
          <Route path="/course/csc193a" element={<Csc193a />} />
          <Route path="/course/csc193a/assignment/:assignmentSlug" element={<Csc193a />} />
          <Route path="/course/stat300" element={<Stat300 />} />
          <Route path="/course/stat300/assignment/:assignmentSlug" element={<Stat300 />} />
          <Route path="/course/stat50" element={<Stat50 />} />
          <Route path="/course/stat50/assignment/:assignmentSlug" element={<Stat50 />} />
          <Route path="/course/math372" element={<Math372 />} />
          <Route path="/course/math372/assignment/:assignmentSlug" element={<Math372 />} />
          <Route path="/course/math400" element={<Math400 />} />
          <Route path="/course/math400/assignment/:assignmentSlug" element={<Math400 />} />
          <Route path="/course/math401" element={<Math401 />} />
          <Route path="/course/math401/assignment/:assignmentSlug" element={<Math401 />} />
          <Route path="/course/math402" element={<Math402 />} />
          <Route path="/course/math402/assignment/:assignmentSlug" element={<Math402 />} />
          <Route path="/course/math410" element={<Math410 />} />
          <Route path="/course/math410/assignment/:assignmentSlug" element={<Math410 />} />
          <Route path="/course/math420" element={<Math420 />} />
          <Route path="/course/math420/assignment/:assignmentSlug" element={<Math420 />} />
          <Route path="/course/esl315" element={<Esl315 />} />
          <Route path="/course/esl315/assignment/:assignmentSlug" element={<Esl315 />} />
          <Route path="/course/esl55" element={<Esl55 />} />
          <Route path="/course/esl55/assignment/:assignmentSlug" element={<Esl55 />} />
          <Route path="/course/esl325" element={<Esl325 />} />
          <Route path="/course/esl325/assignment/:assignmentSlug" element={<Esl325 />} />
          <Route path="/course/esl350" element={<Esl350 />} />
          <Route path="/course/esl350/assignment/:assignmentSlug" element={<Esl350 />} />
          <Route path="/course/eslw340" element={<Eslw340 />} />
          <Route path="/course/eslw340/assignment/:assignmentSlug" element={<Eslw340 />} />
          <Route path="/course/phys310" element={<Phys310 />} />
          <Route path="/course/phys310/assignment/:assignmentSlug" element={<Phys310 />} />
          <Route path="/course/phys350" element={<Phys350 />} />
          <Route path="/course/phys350/assignment/:assignmentSlug" element={<Phys350 />} />
          <Route path="/course/phys410" element={<Phys410 />} />
          <Route path="/course/phys410/assignment/:assignmentSlug" element={<Phys410 />} />
          <Route path="/course/chem310" element={<Chem310 />} />
          <Route path="/course/chem310/assignment/:assignmentSlug" element={<Chem310 />} />
          <Route path="/course/chem400" element={<Chem400 />} />
          <Route path="/course/chem400/assignment/:assignmentSlug" element={<Chem400 />} />
          <Route path="/course/comm301" element={<Comm301 />} />
          <Route path="/course/comm301/assignment/:assignmentSlug" element={<Comm301 />} />
          <Route path="/course/comm311" element={<Comm311 />} />
          <Route path="/course/comm311/assignment/:assignmentSlug" element={<Comm311 />} />
          <Route path="/course/comm321" element={<Comm321 />} />
          <Route path="/course/comm321/assignment/:assignmentSlug" element={<Comm321 />} />
          <Route path="/course/comm325" element={<Comm325 />} />
          <Route path="/course/comm325/assignment/:assignmentSlug" element={<Comm325 />} />
          <Route path="/course/artph300" element={<Artph300 />} />
          <Route path="/course/artph300/assignment/:assignmentSlug" element={<Artph300 />} />
          <Route path="/course/artnm328" element={<Artnm328 />} />
          <Route path="/course/artnm328/assignment/:assignmentSlug" element={<Artnm328 />} />
          <Route path="/course/artph360" element={<Artph360 />} />
          <Route path="/course/artph360/assignment/:assignmentSlug" element={<Artph360 />} />
          <Route path="/course/:courseId" element={<CoursePage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/activities/:activityId" element={<ActivityPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
        <AppShell />
    </ThemeProvider>
  );
}
