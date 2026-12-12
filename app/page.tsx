import Nav from "./(auth)/page/nav";
import Hero from "./(auth)/page/hero";
import AboutMe from "./(auth)/page/aboutme";
import Products from "./(auth)/page/products";
import Experience from "./(auth)/page/experience";
import Projects from "./(auth)/page/projects";
import Skills from "./(auth)/page/skill";
import Education from "./(auth)/page/education";
import Certificates from "./(auth)/page/edu";
import Recommendations from "./(auth)/page/recommendations";
import Contact from "./(auth)/page/connection";
import Footer from "./(auth)/page/footer";
import Chatbot from "./(auth)/page/chatbot";

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <AboutMe />
        <Products />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Certificates />
        <Recommendations />
        <Contact />
      </main>
      <Footer />
      <Chatbot />
    </>
  );
}
