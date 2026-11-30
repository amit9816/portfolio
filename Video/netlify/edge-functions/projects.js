const PORTFOLIO_DATA = {
  owner: {
    name: "Amit Kumar",
    role: "Game Developer & Video Editor",
    education: "BCA Graduate, Maharaja Agrasen University (CGPA 7.3)",
    email: "amitkumar009t@gmail.com",
    socials: {
      instagram: "https://instagram.com/demonicdimensions",
      linkedin: "https://www.linkedin.com/in/amit-kumar-6ba9b334b",
      youtube: "https://youtube.com/@demonicdimensions-i1u"
    }
  },
  projects: [
    {
      id: "flappybird",
      title: "2D Bird Game",
      category: "gamedev",
      badge: "2D BIRD GAME",
      stack: ["Unity", "C#", "2D Gameplay", "Score System", "Sound FX"],
      playableUrl: "https://amit9816.itch.io/endless-bird",
      githubUrl: "https://github.com/amit9816/2D-Bird-Game/tree/main/Assets/Script"
    },
    {
      id: "actionrpg",
      title: "Action RPG Game",
      category: "gamedev",
      badge: "2D ACTION RPG",
      stack: ["Unity", "C#", "Player Controls", "Combat System", "Coin Collection", "Health & Menus"],
      playableUrl: "https://amit9816.itch.io/action-rpg-game",
      githubUrl: "https://github.com/amit9816/Action-RPG-Game/tree/main/Assets/scripts"
    },
    {
      id: "videoedit",
      title: "Men's Grooming Promotional Video",
      category: "videoediting",
      badge: "PREMIERE PRO • 1080x1920 REEL",
      stack: ["Premiere Pro CC", "After Effects", "Color Grading", "Typography Animation"]
    },
    {
      id: "cityaerial",
      title: "Cinematic City Aerial Edit",
      category: "videoediting",
      badge: "DAVINCI RESOLVE • 4K AERIAL EDIT",
      stack: ["DaVinci Resolve", "Cinematic Color Grading", "Aerial Footage", "4K UHD"]
    },
    {
      id: "realestate",
      title: "Real Estate Promotional Video",
      category: "videoediting",
      badge: "DAVINCI RESOLVE • 1080x1920 REEL",
      stack: ["DaVinci Resolve", "After Effects", "Motion Graphics", "Property Showcase"]
    },
    {
      id: "juicesoda",
      title: "Juice Soda Product Advertisement",
      category: "motiongraphics",
      badge: "AFTER EFFECTS • MOTION ADVERTISEMENT",
      stack: ["After Effects", "Product Showcase", "Animated Typography", "Motion Graphics"]
    },
    {
      id: "orange",
      title: "Orange Product Advertisement",
      category: "motiongraphics",
      badge: "AFTER EFFECTS • 1080x1920 REEL",
      stack: ["After Effects", "Product Showcase", "Motion Graphics", "Visual Effects"]
    },
    {
      id: "scifi-hud",
      title: "Holographic Sci-Fi HUD & Gaming Dashboard",
      category: "designproject",
      badge: "FIGMA PROTOTYPE & DESIGN SYSTEM",
      stack: ["Figma", "Adobe Photoshop", "Illustrator", "Design Systems", "Wireframing"]
    }
  ]
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": status === 200 ? "public, s-maxage=3600" : "no-store",
      "netlify-vary": "query=category"
    }
  });
}

export default async (request) => {
  if (request.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const url = new URL(request.url);
  const category = url.searchParams.get("category")?.trim().toLowerCase();

  if (!category) {
    return jsonResponse({
      owner: PORTFOLIO_DATA.owner,
      count: PORTFOLIO_DATA.projects.length,
      projects: PORTFOLIO_DATA.projects
    });
  }

  const filtered = PORTFOLIO_DATA.projects.filter((p) => p.category === category);
  if (filtered.length === 0) {
    return jsonResponse({ error: `Unknown category: ${category}` }, 404);
  }

  return jsonResponse({
    category,
    count: filtered.length,
    projects: filtered
  });
};

export const config = {
  path: "/api/projects",
  cache: "manual"
};
