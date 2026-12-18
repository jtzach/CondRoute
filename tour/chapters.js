window.TOUR = {
  "chapters": [
    {
      "start": 0,
      "title": "One trip, two paths",
      "summary": "Meet the same friend at the same café. How much does sidewalk width change the journey?",
      "url": "https://jtzach.github.io/CondRoute/index.html?source=Seoul&map=map_06&profile=A1&method=reference&edge=e2&show=time%2CA1&weight=0.5"
    },
    {
      "start": 24.112,
      "title": "The six-minute detour",
      "summary": "Separate a required width from a preferred cross slope. Follow both routes on map 06.",
      "url": "https://jtzach.github.io/CondRoute/personas.html?source=Seoul&method=reference"
    },
    {
      "start": 84.854,
      "title": "Three centimeters short",
      "summary": "Change one visual prediction for segment e7 and watch the wheelchair route update.",
      "url": "https://jtzach.github.io/CondRoute/index.html?source=Seoul&map=map_06&profile=A1&method=astra&edge=e7&show=time%2CA1&weight=0.5"
    },
    {
      "start": 121.988,
      "title": "Where the photos come from",
      "summary": "Inspect the Seoul survey locations and see why the study uses controlled maps.",
      "url": "https://jtzach.github.io/CondRoute/seoul/index.html#G1/IMG_8987"
    },
    {
      "start": 158.889,
      "title": "A greener walk",
      "summary": "Compare two paths on map 02 and adjust the importance of visible greenery.",
      "url": "https://jtzach.github.io/CondRoute/index.html?source=WalkScapes&map=map_02&profile=C1&method=reference&edge=e29&show=time%2CC1&weight=0.5"
    },
    {
      "start": 201.7,
      "title": "How wording changes a route",
      "summary": "Open the paper’s companion experiment to compare 800 scripted requests and the plans they produce.",
      "url": "explorer/index.html"
    },
    {
      "start": 240.854,
      "title": "Which methods worked?",
      "summary": "Compare time alone, measured geometry, image segmentation and vision-language models.",
      "url": "https://jtzach.github.io/CondRoute/results.html"
    },
    {
      "start": 275.656,
      "title": "A walk in Athens",
      "summary": "Explore the mapped network in Kypseli and try the same trip with another profile.",
      "url": "https://jtzach.github.io/CondRoute/index.html?source=Kypseli&map=map_04&profile=P10&method=reference&edge=e140&show=time%2CP03%2CP10&weight=0.5"
    }
  ],
  "cues": [
    {
      "start": 0.58,
      "end": 2.88,
      "text": "Imagine we’re meeting a friend for coffee."
    },
    {
      "start": 2.88,
      "end": 5.813,
      "text": "The quickest way there takes us down this sidewalk."
    },
    {
      "start": 6.088,
      "end": 8.908,
      "text": "Now, look at the space between the wall and the curb."
    },
    {
      "start": 8.908,
      "end": 12.091,
      "text": "Would you feel comfortable taking a wheelchair through here?"
    },
    {
      "start": 12.367,
      "end": 13.747,
      "text": "Welcome to CondRoute."
    },
    {
      "start": 13.747,
      "end": 17.978,
      "text": "Let’s see what happens when we tell a route planner exactly what we need."
    },
    {
      "start": 18.253,
      "end": 21.253,
      "text": "Here on the home page, we’re looking at two ways"
    },
    {
      "start": 21.253,
      "end": 23.86,
      "text": "to get from the same start to the same destination."
    },
    {
      "start": 24.332,
      "end": 28.092,
      "text": "Let’s open Personas. Each of these twenty profiles gives"
    },
    {
      "start": 28.092,
      "end": 31.299,
      "text": "us a different reason to choose one street over another."
    },
    {
      "start": 31.574,
      "end": 33.06,
      "text": "Here’s our first traveler."
    },
    {
      "start": 33.06,
      "end": 35.55,
      "text": "“I need at least a meter and a half of sidewalk."
    },
    {
      "start": 35.55,
      "end": 37.736,
      "text": "I prefer a smaller cross slope.”"
    },
    {
      "start": 38.011,
      "end": 40.341,
      "text": "That first sentence is a requirement."
    },
    {
      "start": 40.341,
      "end": 42.996,
      "text": "One narrow stretch rules out the whole path."
    },
    {
      "start": 43.271,
      "end": 44.981,
      "text": "The second is a preference."
    },
    {
      "start": 44.981,
      "end": 49.515,
      "text": "We’d like a sidewalk that tilts less from side to side, if we can find one."
    },
    {
      "start": 49.79,
      "end": 53.111,
      "text": "Let’s open map six and start with travel time alone."
    },
    {
      "start": 53.386,
      "end": 55.176,
      "text": "Follow the dashed blue line."
    },
    {
      "start": 55.176,
      "end": 58.648,
      "text": "That walk takes fifty-seven and a half minutes in our example."
    },
    {
      "start": 59.121,
      "end": 61.211,
      "text": "When I turn on the wheelchair profile,"
    },
    {
      "start": 61.211,
      "end": 65.456,
      "text": "the green line takes us around the other side. That adds six minutes."
    },
    {
      "start": 65.731,
      "end": 68.021,
      "text": "Both routes use Dijkstra’s algorithm."
    },
    {
      "start": 68.021,
      "end": 72.331,
      "text": "The difference is which streets we allow, and how much each one costs."
    },
    {
      "start": 72.606,
      "end": 75.376,
      "text": "Let’s inspect the stretch highlighted in gold."
    },
    {
      "start": 75.376,
      "end": 77.797,
      "text": "Here’s the sidewalk we saw at the beginning."
    },
    {
      "start": 78.27,
      "end": 81.88,
      "text": "It measures just one meter and nineteen centimeters across."
    },
    {
      "start": 81.88,
      "end": 84.602,
      "text": "Now we can see why the shorter route fails."
    },
    {
      "start": 85.074,
      "end": 87.094,
      "text": "What if all we had was a photograph?"
    },
    {
      "start": 87.094,
      "end": 90.68,
      "text": "I’ll switch from field measurements to the estimates from Astra."
    },
    {
      "start": 90.956,
      "end": 92.376,
      "text": "Look at the wheelchair row."
    },
    {
      "start": 92.376,
      "end": 96.412,
      "text": "Even though this walk takes longer, it still breaks the width requirement."
    },
    {
      "start": 96.687,
      "end": 100.767,
      "text": "The clue is on segment seven. Take a moment to look at this picture."
    },
    {
      "start": 100.767,
      "end": 103.007,
      "text": "Does the sidewalk seem wide enough?"
    },
    {
      "start": 103.283,
      "end": 104.74,
      "text": "The model says yes."
    },
    {
      "start": 104.74,
      "end": 108.24,
      "text": "The survey measured one meter and forty-seven centimeters."
    },
    {
      "start": 108.24,
      "end": 110.498,
      "text": "A difference of just three centimeters."
    },
    {
      "start": 110.773,
      "end": 112.783,
      "text": "I’ll change that one answer to no,"
    },
    {
      "start": 112.783,
      "end": 114.897,
      "text": "and leave every other prediction alone."
    },
    {
      "start": 115.369,
      "end": 117.619,
      "text": "There’s our six-minute detour again."
    },
    {
      "start": 117.619,
      "end": 121.735,
      "text": "The same algorithm now finds the best route under the measured conditions."
    },
    {
      "start": 122.208,
      "end": 125.558,
      "text": "Clicking the photo’s name takes us to the Seoul atlas."
    },
    {
      "start": 125.558,
      "end": 128.384,
      "text": "Here we can see where the picture was actually taken."
    },
    {
      "start": 128.659,
      "end": 131.199,
      "text": "The orange dots are surveyed locations."
    },
    {
      "start": 131.199,
      "end": 136.012,
      "text": "Notice how they cluster along a few streets, leaving long gaps in between."
    },
    {
      "start": 136.287,
      "end": 140.187,
      "text": "Across all four sites, nearby photographs cover only"
    },
    {
      "start": 140.187,
      "end": 142.827,
      "text": "about eight percent of the mapped pedestrian network."
    },
    {
      "start": 143.102,
      "end": 146.992,
      "text": "That’s why we place real observations on ten controlled maps."
    },
    {
      "start": 146.992,
      "end": 151.277,
      "text": "We can test alternative paths without guessing what’s in those gaps."
    },
    {
      "start": 151.553,
      "end": 155.563,
      "text": "The Photos page brings together over twelve hundred street views,"
    },
    {
      "start": 155.563,
      "end": 158.637,
      "text": "including walking footage and photographs from Poland."
    },
    {
      "start": 159.109,
      "end": 160.949,
      "text": "Let’s try a different request."
    },
    {
      "start": 160.949,
      "end": 165.034,
      "text": "This time, I’d love a little more greenery on my way to the café."
    },
    {
      "start": 165.309,
      "end": 169.059,
      "text": "I’ve chosen the Polish collection, WalkScapes, and map two."
    },
    {
      "start": 169.059,
      "end": 172.428,
      "text": "The fastest walk takes just over thirty-three minutes."
    },
    {
      "start": 172.703,
      "end": 175.743,
      "text": "This street on the shortcut has almost no greenery."
    },
    {
      "start": 175.743,
      "end": 178.658,
      "text": "Let’s open the first street on the alternative."
    },
    {
      "start": 178.933,
      "end": 182.243,
      "text": "Here, greenery covers about a fifth of the image."
    },
    {
      "start": 182.243,
      "end": 185.405,
      "text": "Those percentages come from human-refined labels."
    },
    {
      "start": 185.877,
      "end": 189.502,
      "text": "The greener walk costs us just over a minute. Would you take it?"
    },
    {
      "start": 189.778,
      "end": 193.478,
      "text": "Watch what happens when I turn the preference weight down to zero."
    },
    {
      "start": 193.478,
      "end": 195.125,
      "text": "The two paths come together."
    },
    {
      "start": 195.4,
      "end": 198.3,
      "text": "Bring the weight back up, and the detour returns."
    },
    {
      "start": 198.3,
      "end": 201.447,
      "text": "You can decide how much that extra greenery matters."
    },
    {
      "start": 201.919,
      "end": 204.83,
      "text": "So far, we’ve given the planner a clear request."
    },
    {
      "start": 204.83,
      "end": 207.494,
      "text": "What happens when we say it in our own words?"
    },
    {
      "start": 207.769,
      "end": 209.96,
      "text": "In the paper’s companion experiment,"
    },
    {
      "start": 209.96,
      "end": 212.84,
      "text": "we wrote 800 versions of ten plans."
    },
    {
      "start": 212.84,
      "end": 215.105,
      "text": "Here’s the wheelchair example again."
    },
    {
      "start": 215.38,
      "end": 218.23,
      "text": "It’s easy to spot the width in the short version."
    },
    {
      "start": 218.23,
      "end": 219.935,
      "text": "Now listen to the longer one."
    },
    {
      "start": 220.211,
      "end": 221.47,
      "text": "“Can you find me a way"
    },
    {
      "start": 221.47,
      "end": 224.918,
      "text": "where I’ve got at least a meter and a half to get through at every point?”"
    },
    {
      "start": 225.391,
      "end": 228.201,
      "text": "The keyword rules treat width as optional."
    },
    {
      "start": 228.201,
      "end": 231.974,
      "text": "Astra recognizes it’s required, and the route changes."
    },
    {
      "start": 232.249,
      "end": 237.6,
      "text": "Across those scripted requests, keywords recovered 324 plans."
    },
    {
      "start": 237.6,
      "end": 240.602,
      "text": "Astra recovered 799."
    },
    {
      "start": 241.074,
      "end": 242.434,
      "text": "Back on the website, Results"
    },
    {
      "start": 242.434,
      "end": 245.388,
      "text": "lets us compare methods across many trips."
    },
    {
      "start": 245.663,
      "end": 250.513,
      "text": "A correct decision finds the lowest-cost route that meets the requirements,"
    },
    {
      "start": 250.513,
      "end": 252.785,
      "text": "or recognizes when none exists."
    },
    {
      "start": 253.06,
      "end": 256.76,
      "text": "On SANPO, time alone gets thirty-two decisions right."
    },
    {
      "start": 256.76,
      "end": 261.683,
      "text": "With Astra’s visual estimates, that rises to forty-seven out of fifty."
    },
    {
      "start": 261.959,
      "end": 265.849,
      "text": "In Poland, an image segmentation model comes out ahead,"
    },
    {
      "start": 265.849,
      "end": 267.649,
      "text": "with forty-three out of fifty."
    },
    {
      "start": 267.924,
      "end": 270.754,
      "text": "For Seoul, measured widths and slopes do best."
    },
    {
      "start": 270.754,
      "end": 275.404,
      "text": "They give forty-eight correct decisions, compared with thirty-one for Astra."
    },
    {
      "start": 275.876,
      "end": 277.846,
      "text": "And here’s Kypseli, in Athens."
    },
    {
      "start": 277.846,
      "end": 282.088,
      "text": "We test ten profiles on ten trips, using a mapped street network."
    },
    {
      "start": 282.363,
      "end": 285.853,
      "text": "Try choosing a different traveler and following their line."
    },
    {
      "start": 285.853,
      "end": 289.675,
      "text": "Then open a street and ask what evidence supports that choice."
    },
    {
      "start": 290.148,
      "end": 292.58,
      "text": "That’s the idea behind CondRoute."
    },
    {
      "start": 292.58,
      "end": 295.58,
      "text": "A useful route starts with listening to the traveler,"
    },
    {
      "start": 295.58,
      "end": 297.99,
      "text": "and knowing which details we need to measure."
    }
  ]
};
