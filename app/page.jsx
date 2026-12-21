import Journey from "./journey";

const github = "https://github.com/noa16-06";
const email = "milchjunge16@gmail.com";

function GitHubLink() {
  return (
    <a className="github" href={github}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11 11 0 0 1 5.9 0c2.2-1.5 3.2-1.2 3.2-1.2.7 1.6.3 2.8.2 3.1.7.8 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .6Z" />
      </svg>
      GitHub <span aria-hidden="true">↗</span>
    </a>
  );
}

const projects = [
  {
    repo: "pyrite",
    title: "Pyrite",
    stack: "Rust · Tauri · CodeMirror",
    summary: "A lightweight Python IDE with code completion, debugging and a built-in pytest runner.",
  },
  {
    repo: "teak",
    title: "teak",
    stack: "Rust · Ratatui",
    summary: "A terminal file manager that keeps the folder tree in view as you browse files and preview their contents.",
  },
  {
    repo: "homeserver",
    title: "Homeserver",
    stack: "Debian · WireGuard · Ollama",
    summary: "A look inside my home network and the services I run on a 2010 Sony Vaio.",
  },
];

function Contact() {
  return (
    <section className="stop right" id="contact" data-stop>
      <div className="panel">
        <p className="tag">Contact</p>
        <h2>Get in touch</h2>
        <p>Have a question about a project or a role you’d like to discuss? Send me an email.</p>
        <a className="email" href={"mailto:" + email}>{email} ↗</a>
        <div className="actions">
          <GitHubLink />
          <a href="#home">Back to top ↑</a>
        </div>
      </div>
    </section>
  );
}

export default function Portfolio() {
  return (
    <Journey github={<GitHubLink />} contact={<Contact />}>
      <section className="stop right" id="about" data-stop>
        <div className="panel">
          <p className="tag">About me</p>
          <h2>Hi, I’m Noa.</h2>
          <p>I go by binary. I’m learning C through small systems programming projects. I recently started a contained Trojan horse lab project to understand malware behavior and how to defend my own systems against it.</p>
          <p>I’m also learning networking and reverse engineering by poking around the devices I own. What does my coffee machine talk to on the network? What about my smart home devices, my TV, or the Fire TV Stick plugged into it?</p>
        </div>
      </section>
      <section className="stop" id="projects" data-stop>
        <div className="panel projects">
          <h2>Selected projects</h2>
          {projects.map(({ repo, title, stack, summary }) => (
            <a className="project" href={github + "/" + repo} key={repo}>
              <h3>{title}<span>↗</span></h3>
              <small>{stack}</small>
              <p>{summary}</p>
            </a>
          ))}
          <a className="more" href={github + "?tab=repositories"}>All repositories ↗</a>
        </div>
      </section>
      <section className="stop" id="security" data-stop>
        <div className="panel">
          <p className="tag">Cybersecurity</p>
          <h2>Understand systems. Defend them.</h2>
          <p>I’m learning C through systems programming and studying malware behavior in a contained lab to understand how to defend my own systems.</p>
          <p>I’m also exploring networking and reverse engineering on devices I own, from smart home hardware and my coffee machine to my TV and Fire TV Stick.</p>
          <p className="hint">C · Networking · Reverse engineering · Defensive security</p>
        </div>
      </section>
      <section className="stop right" id="homelab" data-stop>
        <div className="panel">
          <p className="tag">Homelab</p>
          <h2>My Linux lab</h2>
          <p>I turned an old laptop into a Debian server to learn how to run my own services. It’s where I explore IT security and experiment with local AI.</p>
          <dl>
            <div><dt>WireGuard</dt><dd>Remote access to my network</dd></div>
            <div><dt>Portainer</dt><dd>Container management</dd></div>
            <div><dt>Ollama</dt><dd>Running Qwen locally</dd></div>
          </dl>
          <a className="more" href={github + "/homeserver"}>Explore the setup ↗</a>
        </div>
      </section>
    </Journey>
  );
}
