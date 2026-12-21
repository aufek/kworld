# Tiny Prototype — Cozy Korean World (`kworld`)

A cozy storybook Korean-learning life game built as a zero-dependency standalone HTML app (`index.html`) with 142 embedded native Korean voice clips, 4-room house decorating, interactive town shops, school mini-games, playground, cake bakery, and park fishing.

**Play Live:** https://aufek.com/kworld/

## Highlights

- **142 Native Korean Voice Clips:** Embedded MP3 clips with tap-priority queueing, normal/slow pronunciation speed toggle, romanization toggle, and automatic Web Speech Korean fallback.
- **6-Room Home & Drag-and-Drop Interior Design:** Living Room, Bedroom, Kitchen, Garden, a sunny attic Upstairs, and a brick Basement with Day / Sunset / Night ambiance (bright and warm), ten collectable stuffed animals (drag one onto the bed and it snuggles in with her when she sleeps), 40 pieces of furniture (a big piano, armchair, wardrobe, dollhouse, easel, globe, treasure chest and more), and a **Family** button to invite up to five people (Mom, Dad, Grandma, Grandpa, siblings, baby, friend) who you can tap to dress up (clothes, hair style and colour), interactive furniture (playable 8-key mini piano, 4-channel TV, stove, lamp, bed), pets, poses, and foods.
- **Town Map & 7 Shops:** Hair Salon, Clothing Shop, Bike Shop, Car Shop, Furniture Shop, Pet Shop, and a Grocery Store (fruit, fresh food and pantry items that you can then eat together at home) with live try-on cart checkout.
- **My Shop Mini-Game:** Open your shop, listen to Korean customer orders, and serve matching items for coins and streaks (with optional Auto-Helper).
- **School & Playground:** Hangul Board (Sound & Name modes), Syllable Builder, Listen & Find Quiz, 7-category Flashcards, plus 5 interactive playground rides.
- **Ballet Studio:** Ms Bora calls out Korean ballet moves (tiptoe, spin, jump, dance, bow). Tap the move you hear to finish a 4-move routine for coins and a sticker, or try each move freely.
- **Bakery & Park:** Custom cake decorator + Korean street snacks, plus pond fishing, duck feeding, flower watering, and picnic relaxation.
- **Word Book & Cozy Quests:** Track discovered Korean words and claim quest rewards, auto-saved locally in `localStorage`.

## Build & Verify

```bash
npm run build   # Builds standalone index.html and tiny-prototype.html
npm run verify  # Runs static bundle check + 142-clip check + headless Chrome desktop & mobile E2E suite
```
