import { useState } from "react";

const RECIPES = [
    // --- EXISTING ---
    {
        id: 1,
        title: "Eco-Friendly Fried Rice",
        ingredients: ["rice", "vegetables", "soy sauce", "oil", "garlic", "onion", "egg"],
        description: "Turn yesterday's rice into today's masterpiece. Versatile and delicious.",
        steps: [
            "Heat oil in a pan.",
            "Sauté garlic and onions until fragrant.",
            "Add chopped vegetables and cook until tender.",
            "Toss in the cold cooked rice and stir-fry on high heat.",
            "Drizzle with soy sauce and serve hot."
        ],
        tags: ["Vegetarian", "Quick", "Leftovers"]
    },
    {
        id: 2,
        title: "Rescue Vegetable Soup",
        ingredients: ["vegetables", "broth", "water", "seasoning", "herbs", "carrot", "potato", "celery", "onion"],
        description: "A warm hug in a bowl, perfect for using up wilting veggies.",
        steps: [
            "Chop all available vegetables into bite-sized pieces.",
            "Sauté harder veggies (carrots, potatoes) first.",
            "Add broth or water and bring to a simmer.",
            "Add softer veggies and cook until everything is tender.",
            "Season with salt, pepper, and fresh herbs."
        ],
        tags: ["Vegan", "Gluten-Free", "Healthy"]
    },
    {
        id: 3,
        title: "Banana Bread Bonanza",
        ingredients: ["banana", "flour", "sugar", "butter", "egg", "baking soda", "fruit"],
        description: "The classic solution for overripe bananas. Sweet, moist, and sustainable.",
        steps: [
            "Mash the overripe bananas in a bowl.",
            "Mix in melted butter and sugar.",
            "Beat in the egg and vanilla if you have it.",
            "Stir in flour and baking soda.",
            "Bake at 350°F (175°C) for 60 minutes."
        ],
        tags: ["Dessert", "Baking", "Sweet"]
    },
    {
        id: 4,
        title: "Crispy Potato Skins",
        ingredients: ["potato", "cheese", "bacon", "sour cream", "oil", "skins"],
        description: "Don't toss those peels! Turn them into a crunchy snack.",
        steps: [
            "Wash potato peels thoroughly.",
            "Toss with oil, salt, and pepper.",
            "Roast in oven at 400°F (200°C) until crispy.",
            "Top with cheese and melt.",
            "Serve with sour cream."
        ],
        tags: ["Snack", "Zero-Waste", "Crispy"]
    },
    {
        id: 5,
        title: "Stale Bread Croutons",
        ingredients: ["bread", "oil", "garlic", "herbs"],
        description: "Give old bread a new life as crunchy salad toppers.",
        steps: [
            "Cut stale bread into cubes.",
            "Toss with olive oil, garlic powder, and dried herbs.",
            "Spread on a baking sheet.",
            "Bake at 375°F (190°C) for 10-15 minutes until golden.",
            "Store in an airtight container."
        ],
        tags: ["Side", "Salad", "Easy"]
    },
    // --- NEW ADDITIONS ---
    {
        id: 6,
        title: "Everything Frittata",
        ingredients: ["egg", "cheese", "vegetables", "milk", "onion", "spinach", "leftovers"],
        description: "Got random veggies or cooked meats? Whisk them into eggs for a protein-packed meal.",
        steps: [
            "Whisk eggs with a splash of milk, salt, and pepper.",
            "Sauté any vegetables or leftovers in an oven-safe skillet.",
            "Pour egg mixture over the ingredients.",
            "Cook on stovetop until edges set, then broil in oven until golden.",
            "Slice and serve warm."
        ],
        tags: ["Breakfast", "Protein", "Easy"]
    },
    {
        id: 7,
        title: "Fruit Salad Fiesta",
        ingredients: ["fruit", "apple", "banana", "orange", "grapes", "melon", "berries", "yogurt", "honey"],
        description: "Use up any mix of fruits before they get too soft.",
        steps: [
            "Wash and chop all fruits into bite-sized chunks.",
            "Toss them together in a large bowl.",
            "Drizzle with honey or lime juice to keep fresh.",
            "Serve as is or top with yogurt and granola."
        ],
        tags: ["Healthy", "Dessert", "Raw"]
    },
    {
        id: 8,
        title: "Leftover Smoothie",
        ingredients: ["fruit", "milk", "yogurt", "spinach", "berries", "banana", "juice"],
        description: "Blend nearly any fruit or leafy green into a quick drink.",
        steps: [
            "Add soft fruits (banana, berries, mango) to a blender.",
            "Add a handful of spinach if you want extra nutrients.",
            "Pour in milk, juice, or water.",
            "Blend until smooth. Add ice if needed."
        ],
        tags: ["Drink", "Healthy", "Quick"]
    },
    {
        id: 9,
        title: "Pasta Primavera",
        ingredients: ["pasta", "vegetables", "cheese", "oil", "garlic", "tomato", "zucchini", "peppers"],
        description: "A colorful pasta dish that welcomes any vegetable.",
        steps: [
            "Boil pasta according to package instructions.",
            "Sauté chopped vegetables in olive oil and garlic.",
            "Toss cooked pasta with the veggies and a splash of pasta water.",
            "Top with parmesan cheese and fresh herbs."
        ],
        tags: ["Dinner", "Vegetarian", "Family"]
    },
    {
        id: 10,
        title: "Savoury Bread Pudding",
        ingredients: ["bread", "egg", "milk", "cheese", "onion", "ham", "bacon", "vegetables"],
        description: "Example of how to use stale bread for dinner instead of breakfast.",
        steps: [
            "Cube stale bread and place in a baking dish.",
            "Whisk eggs and milk with salt, pepper, and herbs.",
            "Stir in cheese and any cooked veggies or meat.",
            "Pour over bread and let soak for 15 mins.",
            "Bake at 350°F until set and golden."
        ],
        tags: ["Dinner", "Comfort Food", "Baking"]
    },
    {
        id: 11,
        title: "Quick Quesadillas",
        ingredients: ["tortilla", "cheese", "chicken", "beans", "corn", "vegetables", "salsa"],
        description: "Wrap up any leftovers in a tortilla with cheese.",
        steps: [
            "Place a tortilla in a dry skillet.",
            "Sprinkle cheese and add your leftovers (meat, beans, veggies).",
            "Top with more cheese and fold in half or top with another tortilla.",
            "Cook until golden and cheese melts.",
            "Serve with salsa or sour cream."
        ],
        tags: ["Lunch", "Quick", "Kids"]
    },
    {
        id: 12,
        title: "Roasted Root Medley",
        ingredients: ["potato", "carrot", "beet", "turnip", "onion", "sweet potato", "oil", "herbs"],
        description: "The best way to cook any root vegetable.",
        steps: [
            "Preheat oven to 400°F (200°C).",
            "Chop vegetables into uniform chunks.",
            "Toss with olive oil, salt, and rosemary/thyme.",
            "Roast for 30-40 minutes until tender and caramelized."
        ],
        tags: ["Side", "Vegan", "Healthy"]
    }
];

const GENERIC_TIPS = [
    {
        keywords: ["fruit", "apple", "orange", "grape", "pear", "peach", "plum", "berry"],
        title: "Generic Fruit Rescue",
        description: "Most fruits can be saved! Try freezing them for smoothies, baking them into muffins, or making a quick compote.",
        steps: ["Freeze for later use in smoothies.", "Cook down with sugar for a jam/compote.", "Bake into pies, muffins, or tarts."]
    },
    {
        keywords: ["vegetable", "carrot", "celery", "onion", "pepper", "zucchini", "broccoli", "cauliflower", "spinach", "kale"],
        title: "Generic Veggie Rescue",
        description: "Veggies looking sad? They're perfect for soups, stocks, or stir-frys where texture matters less.",
        steps: ["Simmer in water for vegetable stock.", "Roast at high heat to concentrate flavor.", "Sauté for a quick stir-fry or omelet filling."]
    },
    {
        keywords: ["meat", "chicken", "beef", "pork", "ham", "fish"],
        title: "Leftover Protein Power",
        description: "Cooked meat is great for sandwiches, salads, or adding protein to pasta and rice dishes.",
        steps: ["Shred and use in tacos or sandwiches.", "Add to soups or stews.", "Top a fresh salad for a protein boost."]
    },
    {
        keywords: ["dairy", "milk", "cheese", "yogurt", "cream"],
        title: "Dairy Delight",
        description: "Use dairy before it sours. Perfect for baking or rich sauces.",
        steps: ["Use milk/yogurt in smoothies or pancakes.", "Melt cheese into sauces or casseroles.", "Freeze hard cheese for later use."]
    },
    {
        keywords: ["grain", "rice", "pasta", "quinoa", "oats", "bread"],
        title: "Grain Gain",
        description: "Leftover grains dry out but revive well with heat and moisture.",
        steps: ["Fried rice or stir-fried noodles.", "Grain bowls with fresh toppings.", "Bread pudding or croutons."]
    }
];

function Chef() {
    const [input, setInput] = useState("");
    const [matches, setMatches] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const keywords = input.toLowerCase().split(/[ ,]+/).filter(k => k.length > 2);

        // 1. Exact Recipe Matching
        let results = RECIPES.map(recipe => {
            const matchCount = keywords.filter(k =>
                recipe.ingredients.some(i => i.includes(k)) ||
                recipe.title.toLowerCase().includes(k)
            ).length;
            return { ...recipe, matchScore: matchCount, type: 'recipe' };
        })
            .filter(r => r.matchScore > 0)
            .sort((a, b) => b.matchScore - a.matchScore);

        // 2. Fallback / Category Matching
        if (results.length === 0) {
            const tips = GENERIC_TIPS.filter(tip =>
                keywords.some(k => tip.keywords.some(tk => tk.includes(k) || k.includes(tk)))
            ).map(tip => ({
                id: `tip-${tip.title}`,
                title: tip.title,
                description: tip.description,
                ingredients: [],
                steps: tip.steps,
                tags: ["Tip", "Generic"],
                type: 'tip'
            }));
            results = tips;
        }

        // 3. Ultimate Fallback
        if (results.length === 0) {
            // No matches at all
        }

        setMatches(results);
        setHasSearched(true);
    };

    return (
        <div className="page-container">
            <div className="hero chef-hero" style={{ height: "40vh", minHeight: "300px" }}>
                <div className="hero-content">
                    <h1>ZeroPlate Chef 👨‍🍳</h1>
                    <p>Reducing food waste starts at home. Tell me what ingredients you have, and I'll suggest a rescue recipe.</p>
                </div>
            </div>

            <div className="chef-container">
                <form className="chef-search" onSubmit={handleSearch}>
                    <input
                        type="text"
                        className="chef-input"
                        placeholder="e.g. rice, carrots, stale bread, bananas, chicken..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">Find Recipes</button>
                </form>

                {hasSearched && (
                    <div className="chef-results">
                        {matches.length > 0 ? (
                            <div className="chef-grid">
                                {matches.map(item => (
                                    <div key={item.id} className="recipe-card">
                                        <div className="recipe-header">
                                            <h3>{item.title}</h3>
                                            <div className="recipe-tags">
                                                {item.tags.map(tag => <span key={tag} className="recipe-tag">{tag}</span>)}
                                            </div>
                                        </div>
                                        <p className="recipe-desc">{item.description}</p>

                                        {item.ingredients.length > 0 && (
                                            <div className="recipe-ingredients">
                                                <strong>Matches:</strong> {item.ingredients.join(", ")}
                                            </div>
                                        )}

                                        <div className="recipe-steps">
                                            <h4>{item.type === 'tip' ? 'Ideas:' : 'Instructions:'}</h4>
                                            <ul>
                                                {item.steps.map((step, i) => <li key={i}>{step}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="chef-no-results">
                                <p>No specific recipes found for "{input}".</p>
                                <p>Tip: Try generic terms like "vegetables", "fruit", or "bread".</p>
                                <div style={{ marginTop: '20px' }}>
                                    <strong>General Waste Reduction Tip:</strong>
                                    <p>Most leftovers can be frozen! If you can't eat it today, freeze it for next week.</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Chef;
