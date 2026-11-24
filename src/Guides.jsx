const GUIDES = [
  {
    slug: "italian", flag: "🇮🇹", title: "Italian Cooking: A Beginner's Guide",
    summary: "Simple ingredients, careful technique, and why less is more.",
    intro: "Italian cooking is built on a simple idea: a few good ingredients, treated with respect, beat a long list of complicated ones. A classic plate of pasta may use only five or six items, so each one has to be fresh and well chosen.",
    sections: [
      { h: "Core ingredients", p: "Olive oil, garlic, canned whole tomatoes, dried pasta, hard cheeses such as Parmesan and Pecorino, fresh basil, and good bread sit at the center of most Italian kitchens. Cooks also rely on onions, carrots and celery sautéed slowly as a flavor base." },
      { h: "Techniques worth learning", p: "Salt your pasta water generously, since it is the only chance to season the pasta itself. Save a cup of the starchy cooking water before draining: stirring a splash into the sauce helps it cling to the noodles. Finish pasta in the pan with the sauce for the last minute rather than pouring sauce on top at the table." },
      { h: "Regional differences", p: "Italy is a collection of regions, each with its own habits. The north leans on butter, rice and polenta. The south relies on olive oil, tomatoes, peppers and seafood. Dishes such as risotto, lasagne, pizza and pasta alla Norma each belong to a different part of the country." },
      { h: "Dishes to try first", p: "Spaghetti aglio e olio, a simple tomato and basil pasta, minestrone, risotto with mushrooms, and chicken cacciatore are forgiving dishes that teach the basics." },
    ],
  },
  {
    slug: "indian", flag: "🇮🇳", title: "Indian Cooking: Spices, Layers and Patience",
    summary: "How spices are built up in stages to create deep flavor.",
    intro: "Indian cuisine is not one cuisine but many. The food of Punjab differs sharply from Kerala, Bengal or Gujarat. What connects them is a thoughtful use of spices, added in stages so that each one contributes something different.",
    sections: [
      { h: "The spice toolkit", p: "Cumin, coriander, turmeric, mustard seed, cardamom, cloves, cinnamon, red chili and garam masala cover a huge range of dishes. Fresh ginger, garlic and green chilies are used almost daily. Whole spices are usually heated in oil first, a step called tempering or tadka, which releases their aroma." },
      { h: "Building a curry base", p: "Many curries start with onions cooked slowly until golden, then ginger and garlic, then ground spices, then tomatoes or yogurt. Rushing the onions is the most common beginner mistake. Patience at this stage gives the finished dish its depth." },
      { h: "Staples beyond curry", p: "Lentils (dal), chickpeas, rice, flatbreads such as roti and naan, and yogurt-based sides called raita make up everyday meals. Vegetarian cooking is a major part of Indian food and is full of variety, not just a substitute for meat dishes." },
      { h: "Dishes to try first", p: "Dal tadka, chana masala, butter chicken, vegetable biryani and aloo gobi are good starting points. Adjust chili to taste: most recipes are easy to make milder without losing character." },
    ],
  },
  {
    slug: "mexican", flag: "🇲🇽", title: "Mexican Cooking: Beyond Tacos",
    summary: "Corn, chilies, beans and the fresh finishing touches.",
    intro: "Mexican food is a deep and varied tradition, recognized by UNESCO as an important cultural heritage. It goes far beyond what many people know from restaurant menus, and it starts with corn, beans and chilies.",
    sections: [
      { h: "Corn is the foundation", p: "Tortillas, tamales, pozole and many street snacks come from corn. Traditional masa is made by soaking corn in an alkaline solution, which improves flavor and nutrition. Warm tortillas, ideally fresh, make a noticeable difference to any meal." },
      { h: "Understanding chilies", p: "Chilies are used for flavor, not only heat. Dried chilies such as ancho, guajillo and pasilla give sauces a rich, fruity depth when toasted briefly and blended. Fresh chilies like jalapeño and serrano add brightness. Removing seeds and veins lowers the heat." },
      { h: "Fresh finishing touches", p: "Lime juice, chopped onion, cilantro, radish and crumbled cheese are added at the end to lift a dish. Salsas range from raw and bright to roasted and smoky." },
      { h: "Dishes to try first", p: "Chicken tinga, black bean soup, chilaquiles, shrimp tacos and enchiladas with a red chili sauce are all approachable and show the range of the cuisine." },
    ],
  },
  {
    slug: "japanese", flag: "🇯🇵", title: "Japanese Home Cooking: Simple and Balanced",
    summary: "Dashi, rice, and the idea of balance at the table.",
    intro: "Everyday Japanese food is quite different from sushi restaurants. Home meals usually center on rice, soup, a main dish and a few small side dishes, aiming for balance in flavor, color and texture.",
    sections: [
      { h: "The pantry", p: "Soy sauce, mirin, sake, miso, rice vinegar, sesame oil, dried seaweed (kombu) and dried bonito flakes cover most recipes. Short-grain rice is rinsed until the water runs clearer and then steamed." },
      { h: "Dashi, the quiet base", p: "Dashi is a light stock made from kombu and bonito flakes. It is the base of miso soup, simmered dishes and many sauces, and it provides a savory depth called umami without heaviness." },
      { h: "Cooking style", p: "Dishes are often simmered, grilled or lightly stir-fried, with small portions and careful seasoning. Presentation matters, but home cooks keep it simple: a neat mound of rice, a few garnishes, and a clean plate." },
      { h: "Dishes to try first", p: "Miso soup, chicken teriyaki, oyakodon (chicken and egg over rice), tamagoyaki (rolled omelet) and vegetable tempura are friendly places to begin." },
    ],
  },
  {
    slug: "nigerian", flag: "🇳🇬", title: "Nigerian Cooking: Bold Flavors and Big Pots",
    summary: "Jollof rice, stews, and the importance of the pepper base.",
    intro: "Nigerian cuisine is full of bold flavors, generous portions and food meant to be shared. Nigeria has hundreds of ethnic groups, and its dishes differ by region, but a few building blocks appear again and again.",
    sections: [
      { h: "The pepper base", p: "Many stews and rice dishes begin with a blended mix of red bell peppers, tomatoes, onions and scotch bonnet peppers. This mixture is fried in oil until the water cooks off and the color deepens. Cooking it well is what separates an average stew from an excellent one." },
      { h: "Jollof rice", p: "Jollof is a one-pot rice dish cooked in that tomato-pepper base with stock and spices. It is loved across West Africa, and friendly debates about whose version is best are part of the culture. The key is cooking on low heat with a tight lid so the rice steams rather than turns mushy." },
      { h: "Swallows and soups", p: "Soups such as egusi (ground melon seed), ogbono and efo riro are eaten with starchy sides called swallows, including pounded yam, eba and amala. You pinch off a piece with your fingers and use it to scoop the soup." },
      { h: "Dishes to try first", p: "Jollof rice, fried plantain, pepper soup and egusi soup are good introductions. Reduce the scotch bonnet if you prefer less heat." },
    ],
  },
  {
    slug: "sudanese", flag: "🇸🇩", title: "Sudanese Cooking: Hearty, Humble and Hospitable",
    summary: "Ful, kisra, stews and the culture of sharing meals.",
    intro: "Sudanese food reflects the country's place at the meeting point of Africa and the Arab world. Meals are hearty, based on grains, legumes and stews, and hospitality is central: guests are always offered food.",
    sections: [
      { h: "Staples", p: "Sorghum and wheat are the main grains. Kisra, a thin fermented flatbread, and asida, a soft dough made from sorghum or wheat flour, are eaten with stews. Fava beans, lentils, okra and dried meat are also common." },
      { h: "Ful medames", p: "Ful, slow-cooked fava beans, is a popular breakfast. It is mashed lightly and topped with oil, cumin, lemon, chopped tomato, onion and sometimes cheese or egg, then eaten with bread." },
      { h: "Stews and sauces", p: "Mulah refers to a family of stews, such as weka (dried okra) or tamia-based dishes, served over asida or rice. Peanut paste, dried spices and tomatoes are frequently used for depth." },
      { h: "Dishes to try first", p: "Ful with fresh bread, lentil soup, tamiya (Sudanese-style falafel) and a simple lamb or chicken stew with rice are accessible starting points." },
    ],
  },
  {
    slug: "iraqi", flag: "🇮🇶", title: "Iraqi Cooking: Rice, Stuffed Dishes and Slow Stews",
    summary: "From dolma to masgouf, the cuisine of Mesopotamia.",
    intro: "Iraqi cuisine draws on thousands of years of history in Mesopotamia, the land between the Tigris and Euphrates rivers. It features rice, grilled meats, stews and many stuffed vegetables.",
    sections: [
      { h: "Rice and bread", p: "Rice, often cooked with vermicelli, saffron or a little turmeric, is central. Flatbreads such as samoon and khubz accompany most meals." },
      { h: "Dolma and stuffing", p: "Dolma is a family dish of vegetables and vine leaves stuffed with rice, herbs and sometimes meat, then simmered gently. Onions, zucchini, peppers and tomatoes are all used. It takes time, which is why it is often made for gatherings." },
      { h: "Stews and grills", p: "Khoresh-style stews with tomato, okra or beans are served over rice. Grilled fish known as masgouf, kebabs and tikka are popular for special occasions, and dates feature in desserts and everyday snacks." },
      { h: "Dishes to try first", p: "Chicken and rice (timman), okra stew, lentil soup and a simple dolma are good starting points." },
    ],
  },
  {
    slug: "thai", flag: "🇹🇭", title: "Thai Cooking: Balancing Sweet, Sour, Salty and Spicy",
    summary: "Pastes, herbs and the art of seasoning to taste.",
    intro: "Thai cooking aims for balance among sweet, sour, salty and spicy flavors in a single dish. Cooks taste constantly and adjust, which is a habit any home cook can adopt.",
    sections: [
      { h: "Key ingredients", p: "Fish sauce, lime juice, palm or brown sugar, chilies, garlic, lemongrass, galangal, kaffir lime leaves, coconut milk and fresh herbs such as Thai basil and cilantro make up the core flavors." },
      { h: "Curry pastes", p: "Red, green and yellow curry pastes are made by pounding herbs and spices together. Good store-bought paste is a fair shortcut. Frying the paste briefly in coconut cream before adding other ingredients brings out its aroma." },
      { h: "Stir-fry and fast cooking", p: "Many Thai dishes cook quickly over high heat, so prepare everything before you start. Pad kra pao and pad thai both finish in minutes." },
      { h: "Dishes to try first", p: "Green curry with chicken, pad thai, tom yum soup, and mango with sticky rice cover the main flavor styles." },
    ],
  },
];

const wrap = { minHeight: "100vh", background: "#0B0B0F", fontFamily: "'Inter',system-ui,sans-serif", color: "#fff", padding: "40px 20px" };
const inner = { maxWidth: 700, margin: "0 auto" };
const link = { color: "#FF7A00", fontSize: 13, textDecoration: "none", display: "inline-block", marginBottom: 24 };
const card = { background: "rgba(255,255,255,0.04)", borderRadius: 16, padding: 24, marginBottom: 16, border: "1px solid rgba(255,255,255,0.06)" };
const foot = { color: "rgba(255,255,255,0.3)", fontSize: 12, textDecoration: "none" };

function Footer() {
  return (
    <div style={{ textAlign: "center", marginTop: 32, display: "flex", justifyContent: "center", gap: 24, flexWrap: "wrap" }}>
      <a href="/" style={foot}>Home</a>
      <a href="/guides" style={foot}>Guides</a>
      <a href="/about" style={foot}>About</a>
      <a href="/privacy" style={foot}>Privacy Policy</a>
      <a href="/contact" style={foot}>Contact</a>
    </div>
  );
}

export default function Guides() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const slug = parts[1];
  const guide = GUIDES.find((g) => g.slug === slug);

  if (slug && guide) {
    return (
      <div style={wrap}>
        <div style={inner}>
          <a href="/guides" style={link}>← All guides</a>
          <div style={{ fontSize: 56, marginBottom: 8 }}>{guide.flag}</div>
          <h1 style={{ fontSize: 30, fontWeight: 900, marginBottom: 12 }}>{guide.title}</h1>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.65)", lineHeight: 1.8, marginBottom: 24 }}>{guide.intro}</p>
          {guide.sections.map((s) => (
            <div key={s.h} style={card}>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{s.h}</h2>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", lineHeight: 1.8 }}>{s.p}</p>
            </div>
          ))}
          <div style={{ textAlign: "center", padding: 28, background: "rgba(255,122,0,0.06)", borderRadius: 20, border: "1px solid rgba(255,122,0,0.15)" }}>
            <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Ready to cook {guide.title.split(" ")[0]} food?</p>
            <a href="/" style={{ color: "#FF7A00", fontWeight: 700, fontSize: 15 }}>Generate a recipe on Food Continent →</a>
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div style={wrap}>
      <div style={inner}>
        <a href="/" style={link}>← Back to Food Continent</a>
        <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 12 }}>Cuisine Guides</h1>
        <p style={{ fontSize: 15, color: "rgba(255,255,255,0.55)", lineHeight: 1.8, marginBottom: 28 }}>
          Short, practical introductions to world cuisines: the key ingredients, the techniques that matter, and a few dishes that are easy to start with.
        </p>
        {GUIDES.map((g) => (
          <a key={g.slug} href={"/guides/" + g.slug} style={{ ...card, display: "block", textDecoration: "none", color: "#fff" }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{g.flag} {g.title}</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{g.summary}</div>
          </a>
        ))}
        <Footer />
      </div>
    </div>
  );
}

export const GUIDE_SLUGS = GUIDES.map((g) => g.slug);
