/* The best free material from other sites.
   MORE: per lesson, v = [YouTube id, title, channel], links = [kind, label, url] */
const YT = "https://www.youtube.com/watch?v=", VG = "https://visualgo.net/en/", US = "https://www.cs.usfca.edu/~galles/visualization/",
  TH = "https://www.techinterviewhandbook.org/algorithms/", PY = "https://docs.python.org/3/", CP = "https://cp-algorithms.com/",
  UG = "https://usaco.guide/", CS = "https://cses.fi/problemset/task/", GG = "https://www.geeksforgeeks.org/dsa/";

const MORE = {
  "py-values": { v: ["khKv-8q7YmY", "Integers and floats", "Corey Schafer"], links: [["Read", "Python docs: an informal introduction", PY + "tutorial/introduction.html"], ["Practise", "Exercism: Python track", "https://exercism.org/tracks/python"]] },
  "py-decisions": { v: ["6iF8Xb7Z3wQ", "Loops and iterations", "Corey Schafer"], links: [["Read", "Python docs: control flow", PY + "tutorial/controlflow.html"], ["Watch", "Conditionals and booleans, Corey Schafer", YT + "DZwmZ8Usvnk"], ["Practise", "CSES: Weird Algorithm", CS + "1068"]] },
  "py-lists": { v: ["W8KRzm-HUcc", "Lists, tuples and sets", "Corey Schafer"], links: [["Read", "W3Schools: Python tutorial", "https://www.w3schools.com/python/"], ["Practise", "HackerRank: Python", "https://www.hackerrank.com/domains/python"]] },
  "py-functions": { v: ["9Os0o3wzS_I", "Functions", "Corey Schafer"], links: [["Read", "Python docs: defining functions", PY + "tutorial/controlflow.html"], ["See", "Python Tutor: watch any code run", "https://pythontutor.com/visualize.html"]] },
  "py-dicts": { v: ["daefaLgNkw0", "Dictionaries", "Corey Schafer"], links: [["Read", "Python docs: data structures", PY + "tutorial/datastructures.html"], ["Read", "Python docs: Counter and defaultdict", PY + "library/collections.html"], ["Practise", "CSES: Distinct Numbers", CS + "1621"]] },
  "py-classes": { v: ["ZDa-Z5JzLYM", "Classes and instances", "Corey Schafer"], links: [["Read", "Python docs: classes", PY + "tutorial/classes.html"], ["See", "Python Tutor: see objects and arrows", "https://pythontutor.com/visualize.html"]] },
  "leetcode-start": { v: ["DjYZk8nrXVY", "LeetCode was hard until I learned these 15 patterns", "Ashish Pratap Singh"], links: [["Read", "Tech Interview Handbook: how to prepare", "https://www.techinterviewhandbook.org/coding-interview-prep/"]] },
  "big-o": { v: ["D6xkbGLQesk", "Big O notation and time complexity", "CS Dojo"], links: [["Read", "Big-O cheat sheet", "https://www.bigocheatsheet.com/"], ["Read", "USACO Guide: time complexity", UG + "bronze/time-comp"], ["Watch", "Big O in 5 minutes, Michael Sambol", YT + "__vX2sjlpXU"]] },
  "arrays": { v: ["1pkOgXD63yU", "Best time to buy and sell stock", "NeetCode"], links: [["Read", "Array cheat sheet", TH + "array/"], ["See", "VisuAlgo: arrays", VG + "array"], ["Practise", "CSES: Missing Number", CS + "1083"], ["Practise", "CSES: Repetitions", CS + "1069"]] },
  "hash-maps": { v: ["shs0KM3wKv8", "Hash tables", "HackerRank"], links: [["Watch", "Two Sum explained, NeetCode", YT + "KLlXCFG5TnA"], ["See", "VisuAlgo: hash table", VG + "hashtable"], ["Read", "Programiz: hash table", "https://www.programiz.com/dsa/hash-table"], ["Practise", "CSES: Sum of Two Values", CS + "1640"]] },
  "prefix-sums": { v: ["fFVZt-6sgyo", "Subarray sum equals K", "NeetCode"], links: [["Read", "USACO Guide: prefix sums", UG + "silver/prefix-sums"], ["Read", "GeeksforGeeks: prefix sum array", GG + "prefix-sum-array-implementation-applications-competitive-programming/"], ["Practise", "CSES: Static Range Sum Queries", CS + "1646"]] },
  "sorting": { v: ["kPRA0W1kECg", "15 sorting algorithms in 6 minutes", "Timo Bingmann"], links: [["Watch", "Merge sort in 3 minutes, Michael Sambol", YT + "4VqmGXwpLqc"], ["See", "VisuAlgo: sorting", VG + "sorting"], ["Read", "Python docs: sorting techniques", PY + "howto/sorting.html"]] },
  "two-pointers": { v: ["cQ1Oz4ckceM", "Two Sum II", "NeetCode"], links: [["Read", "USACO Guide: two pointers", UG + "silver/two-pointers"], ["Read", "GeeksforGeeks: two pointers", GG + "two-pointers-technique/"], ["Practise", "CSES: Ferris Wheel", CS + "1090"], ["Practise", "CSES: Sum of Three Values", CS + "1641"]] },
  "sliding-window": { v: ["MK-NZ4hN7rs", "Sliding window: mental models", "Ryan Schachte"], links: [["Watch", "Longest substring, NeetCode", YT + "wiGpQwVHdE0"], ["Read", "USACO Guide: sliding window", UG + "gold/sliding-window"], ["Practise", "CSES: Playlist", CS + "1141"]] },
  "binary-search": { v: ["P3YID7liBug", "Binary search", "HackerRank"], links: [["Read", "CP-Algorithms: binary search", CP + "num_methods/binary_search.html"], ["See", "USF: search animation", US + "Search.html"], ["Read", "Python docs: bisect", PY + "library/bisect.html"]] },
  "search-answer": { v: ["U2SozAs9RzA", "Koko eating bananas", "NeetCode"], links: [["Read", "USACO Guide: binary search", UG + "silver/binary-search"], ["Practise", "CSES: Factory Machines", CS + "1620"]] },
  "stack": { v: ["WTzjTskDFMg", "Valid parentheses", "NeetCode"], links: [["See", "USF: stack animation", US + "StackArray.html"], ["Read", "Stack cheat sheet", TH + "stack/"], ["Watch", "Stacks and queues, HackerRank", YT + "wjI1WNcIntg"]] },
  "monotonic-stack": { v: ["cTBiBSnjO3c", "Daily temperatures", "NeetCode"], links: [["Read", "GeeksforGeeks: monotonic stack", GG + "introduction-to-monotonic-stack-2/"], ["Read", "USACO Guide: stacks", UG + "gold/stacks"], ["Practise", "CSES: Nearest Smaller Values", CS + "1645"]] },
  "queue": { v: ["wjI1WNcIntg", "Stacks and queues", "HackerRank"], links: [["See", "USF: queue animation", US + "QueueLL.html"], ["Read", "Queue cheat sheet", TH + "queue/"], ["Practise", "CSES: Josephus Problem I", CS + "2162"]] },
  "linked-list": { v: ["G0_I-ZF0S38", "Reverse a linked list", "NeetCode"], links: [["Watch", "Introduction to linked lists, mycodeschool", YT + "NobHlGUjV3g"], ["See", "VisuAlgo: linked list", VG + "list"], ["Read", "Linked list cheat sheet", TH + "linked-list/"]] },
  "fast-slow": { v: ["gBTe7lFR3vc", "Linked list cycle", "NeetCode"], links: [["Read", "GeeksforGeeks: Floyd's cycle finding", GG + "floyds-cycle-finding-algorithm/"]] },
  "recursion": { v: ["IJDJ0kBx2LM", "Recursion, full course", "freeCodeCamp"], links: [["Watch", "Recursion in short, HackerRank", YT + "KEEKn7Me-ms"], ["See", "VisuAlgo: recursion tree", VG + "recursion"], ["Read", "Recursion cheat sheet", TH + "recursion/"]] },
  "tree-dfs": { v: ["fAAZixBzIAI", "Binary tree algorithms, full course", "freeCodeCamp"], links: [["Watch", "Maximum depth, 3 solutions, NeetCode", YT + "hTM3phVI6YQ"], ["Read", "Tree cheat sheet", TH + "tree/"], ["Practise", "CSES: Tree Diameter", CS + "1131"]] },
  "tree-bfs": { v: ["6ZnyEApgFYg", "Level order traversal", "NeetCode"], links: [["Read", "Tree cheat sheet", TH + "tree/"]] },
  "bst": { v: ["pYT9F8_LFTM", "Binary search tree", "mycodeschool"], links: [["Watch", "Validate a BST, NeetCode", YT + "s6ATEkipzow"], ["See", "VisuAlgo: BST and AVL tree", VG + "bst"]] },
  "heap": { v: ["t0Cq6tVNRBA", "Heaps", "HackerRank"], links: [["Watch", "Heaps in 3 minutes, Michael Sambol", YT + "0wPlzMU-k00"], ["See", "VisuAlgo: binary heap", VG + "heap"], ["Read", "Python docs: heapq", PY + "library/heapq.html"]] },
  "trie": { v: ["oobqoCJlHA0", "Implement a trie", "NeetCode"], links: [["Watch", "Trie explained, Lukas Vyhnalek", YT + "-urNrIAQnNo"], ["See", "USF: trie animation", US + "Trie.html"], ["Read", "Trie cheat sheet", TH + "trie/"]] },
  "backtracking": { v: ["REOH22Xwdkk", "Subsets", "NeetCode"], links: [["Watch", "Backtracking crash course, freeCodeCamp", YT + "A80YzvNwqXA"], ["See", "USF: N queens animation", US + "RecQueens.html"], ["Read", "USACO Guide: complete search with recursion", UG + "bronze/complete-rec"], ["Practise", "CSES: Chessboard and Queens", CS + "1624"]] },
  "graph-dfs": { v: ["tWVWeAqZ0WU", "Graph algorithms, full course", "freeCodeCamp"], links: [["Watch", "Number of islands, NeetCode", YT + "pV2kpPD66nE"], ["See", "VisuAlgo: DFS and BFS", VG + "dfsbfs"], ["Practise", "CSES: Counting Rooms", CS + "1192"]] },
  "graph-bfs": { v: ["xlVX7dXLS64", "BFS visualized and explained", "Reducible"], links: [["See", "Red Blob Games: interactive pathfinding", "https://www.redblobgames.com/pathfinding/a-star/introduction.html"], ["Read", "CP-Algorithms: BFS", CP + "graph/breadth-first-search.html"], ["Practise", "CSES: Labyrinth", CS + "1193"]] },
  "topological-sort": { v: ["EgI5nU9etnU", "Course schedule", "NeetCode"], links: [["Watch", "Topological sort, WilliamFiset", YT + "eL-KzMXSXXI"], ["See", "USF: in-degree animation", US + "TopoSortIndegree.html"], ["Practise", "CSES: Course Schedule", CS + "1679"]] },
  "union-find": { v: ["ibjEGG7ylHk", "Union find introduction", "WilliamFiset"], links: [["See", "VisuAlgo: union find", VG + "ufds"], ["Read", "CP-Algorithms: disjoint set union", CP + "data_structures/disjoint_set_union.html"], ["Practise", "CSES: Road Construction", CS + "1676"]] },
  "dijkstra": { v: ["GazC3A4OQTE", "Dijkstra's algorithm", "Computerphile"], links: [["Watch", "Dijkstra step by step, Abdul Bari", YT + "XB4MIexjvY0"], ["See", "VisuAlgo: shortest paths", VG + "sssp"], ["Practise", "CSES: Shortest Routes I", CS + "1671"]] },
  "dp-one": { v: ["aPQY__2H3tE", "5 simple steps for dynamic programming", "Reducible"], links: [["Watch", "Dynamic programming, full course, freeCodeCamp", YT + "oBt53YbR9Kk"], ["Read", "USACO Guide: introduction to DP", UG + "gold/intro-dp"], ["Practise", "CSES: Dice Combinations", CS + "1633"]] },
  "knapsack": { v: ["H9bfqozjoqs", "Coin change", "NeetCode"], links: [["Watch", "0/1 knapsack, Abdul Bari", YT + "nLmhmB6NzcM"], ["Read", "USACO Guide: knapsack", UG + "gold/knapsack"], ["Practise", "CSES: Book Shop", CS + "1158"]] },
  "dp-grid": { v: ["Ua0GhsJSlWM", "Longest common subsequence", "NeetCode"], links: [["Watch", "Unique paths, NeetCode", YT + "IlEsdxuD4lY"], ["See", "USF: LCS animation", US + "DPLCS.html"], ["Practise", "CSES: Edit Distance", CS + "1639"]] },
  "greedy": { v: ["bC7o8P_Ste4", "Greedy algorithms tutorial", "freeCodeCamp"], links: [["Watch", "Jump game, NeetCode", YT + "Yan0cv2cLy8"], ["Read", "USACO Guide: greedy", UG + "bronze/intro-greedy"], ["Practise", "CSES: Maximum Subarray Sum", CS + "1643"]] },
  "intervals": { v: ["44H3cEC2fFM", "Merge intervals", "NeetCode"], links: [["Read", "Interval cheat sheet", TH + "interval/"], ["Practise", "CSES: Movie Festival", CS + "1629"]] },
  "bits": { v: ["qMPX1AOa83k", "Single number", "NeetCode"], links: [["See", "VisuAlgo: bitmask", VG + "bitmask"], ["Read", "CP-Algorithms: bit manipulation", CP + "algebra/bit-manipulation.html"], ["Watch", "Number of 1 bits, NeetCode", YT + "5Km3utixwZs"]] },
  "whats-next": { v: ["utDu3Q7Flrw", "Top 5 graph algorithms for interviews", "NeetCode"], links: [["Practise", "Grind 75", "https://www.techinterviewhandbook.org/grind75/"], ["Practise", "NeetCode roadmap", "https://neetcode.io/roadmap"], ["Read", "Matrix cheat sheet", TH + "matrix/"], ["Practise", "Pramp: practice interviews with a partner", "https://www.pramp.com/"]] },
};

/* The Free resources page: [group, intro, [[name, url, what it's best for]]] */
const LIBRARY = [
  ["See it move", "For the moment when words aren't enough.", [
    ["VisuAlgo", "https://visualgo.net/en", "Animations for nearly every structure and algorithm, with your own input."],
    ["Python Tutor", "https://pythontutor.com/visualize.html", "Paste your own Python and watch variables and arrows change line by line."],
    ["USF visualizations", "https://www.cs.usfca.edu/~galles/visualization/BFS.html", "Simple animations for heaps, tries, trees and graphs."],
    ["Algorithm Visualizer", "https://algorithm-visualizer.org/", "Code on one side, the picture on the other."],
    ["Red Blob Games", "https://www.redblobgames.com/pathfinding/a-star/introduction.html", "The clearest interactive explanation of pathfinding."]]],
  ["Watch", "Pick one teacher per topic and finish the video.", [
    ["Data structures and algorithms in Python", YT + "pkYVOmU3MgA", "freeCodeCamp's full beginner course."],
    ["Algorithms and data structures tutorial", YT + "8hly31xKli0", "freeCodeCamp. Slow and friendly, with no maths background needed."],
    ["MIT 6.006 Introduction to Algorithms", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", "The real university course, with lectures and notes. For when you want the proofs."],
    ["Learn Python, full course", YT + "rfscVS0vtbw", "freeCodeCamp. Use it if the first stage here feels too quick."]]],
  ["Read", "Good for looking things up again later.", [
    ["Tech Interview Handbook", "https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/", "Short cheat sheets per topic, with edge cases to remember."],
    ["GeeksforGeeks DSA tutorial", GG + "dsa-tutorial-learn-data-structures-and-algorithms/", "An article on almost anything you can name."],
    ["Programiz DSA", "https://www.programiz.com/dsa", "Beginner explanations with clean pictures."],
    ["USACO Guide", "https://usaco.guide/bronze/time-comp", "A structured path for competitive programming, from bronze to platinum."],
    ["CP-Algorithms", "https://cp-algorithms.com/graph/breadth-first-search.html", "Precise and deeper. Read it after you know the basics. Code is in C++."],
    ["Big-O cheat sheet", "https://www.bigocheatsheet.com/", "All the running times on one page."],
    ["TheAlgorithms on GitHub", "https://github.com/TheAlgorithms/Python", "Hundreds of algorithms written in plain Python."]]],
  ["Practise", "LeetCode is the main one. These add variety.", [
    ["LeetCode", "https://leetcode.com/problemset/", "Every lesson here links to it. A free account is enough for this whole roadmap."],
    ["CSES Problem Set", "https://cses.fi/problemset/", "A tidy list of classic problems, all free. You read input and print output yourself."],
    ["HackerRank data structures", "https://www.hackerrank.com/domains/data-structures", "Small steps, good for the first weeks."],
    ["Exercism", "https://exercism.org/tracks/python", "Python exercises with free feedback from mentors."],
    ["Codewars", "https://www.codewars.com/", "Short puzzles, and you see other people's solutions after yours."]]],
  ["Learn Python", "If the language itself is what slows you down.", [
    ["CS50 Python", "https://cs50.harvard.edu/python/", "Harvard's free beginner course with graded exercises."],
    ["Automate the Boring Stuff", "https://automatetheboringstuff.com/", "A free online book that starts from nothing."],
    ["Official Python tutorial", PY + "tutorial/introduction.html", "Exact and complete."],
    ["W3Schools Python", "https://www.w3schools.com/python/", "Quick look-ups with small examples."]]],
  ["Lists and interviews", "Choose one list. Finish it before you look at another.", [
    ["Grind 75", "https://www.techinterviewhandbook.org/grind75/", "75 well-chosen LeetCode problems, adjustable to your weeks and hours."],
    ["NeetCode roadmap", "https://neetcode.io/roadmap", "Problems by pattern with free video solutions. The courses on the site are paid."],
    ["Striver's A2Z sheet", "https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet", "A very long sheet, popular for placements in India."],
    ["roadmap.sh DSA", "https://roadmap.sh/datastructures-and-algorithms", "A map of everything that belongs to the subject."],
    ["Pramp", "https://www.pramp.com/", "Free practice interviews with another learner."]]],
];

/* Cheat sheet */
const CLUES = [
  ["A pair, a duplicate, a count", "Hash map or set", "hash-maps"], ["Sum of a range, asked many times", "Prefix sums", "prefix-sums"],
  ["Sorted list, find a pair", "Two pointers", "two-pointers"], ["Longest or shortest substring or subarray", "Sliding window", "sliding-window"],
  ["Sorted input, or O(log n) required", "Binary search", "binary-search"], ["Smallest value that still works", "Search on the answer", "search-answer"],
  ["Matching pairs, undo, nesting", "Stack", "stack"], ["Next greater or smaller element", "Monotonic stack", "monotonic-stack"],
  ["Middle or cycle of a linked list", "Fast and slow pointers", "fast-slow"], ["Tree: depth, sum, path", "Depth-first search", "tree-dfs"],
  ["Tree: levels or nearest", "Breadth-first search", "tree-bfs"], ["K largest, k smallest, k most frequent", "Heap", "heap"],
  ["Words that start with", "Trie", "trie"], ["All combinations, all orders", "Backtracking", "backtracking"],
  ["Connected areas, islands", "DFS on a graph", "graph-dfs"], ["Fewest steps, equal cost", "BFS", "graph-bfs"],
  ["Tasks that depend on tasks", "Topological sort", "topological-sort"], ["Groups that merge over time", "Union find", "union-find"],
  ["Cheapest path, different costs", "Dijkstra", "dijkstra"], ["How many ways, best total", "Dynamic programming", "dp-one"],
  ["Reach an exact total with items", "Knapsack", "knapsack"], ["Two strings compared", "DP on a table", "dp-grid"],
  ["Start and end times", "Sort the intervals", "intervals"], ["Everything twice except one", "XOR", "bits"],
];
const COSTS = [
  ["List", "read ~a[i]~, ~append~, ~pop()~", "O(1)"], ["List", "~insert(0, x)~, ~pop(0)~, ~x in a~, slicing", "O(n)"], ["List", "~sort()~, ~sorted()~", "O(n log n)"],
  ["Dict, set", "get, set, delete, ~in~", "O(1) average"], ["Deque", "~append~, ~appendleft~, ~pop~, ~popleft~", "O(1)"],
  ["Heap", "~heappush~, ~heappop~", "O(log n)"], ["Heap", "~heapify~", "O(n)"], ["String", "~s + t~, slicing, ~\"\".join~", "O(length)"], ["bisect", "~bisect_left~ on a sorted list", "O(log n)"],
];
const LIMITS = [["up to 20", "O(2ⁿ)", "Backtracking", 12], ["up to 500", "O(n³)", "Three loops, some DP", 28], ["up to 5,000", "O(n²)", "Two loops, table DP", 48], ["up to 100,000", "O(n log n)", "Sorting, heap, binary search", 74], ["up to 1,000,000", "O(n)", "One pass, hash map, window", 90], ["far beyond that", "O(log n) or O(1)", "Binary search, a formula", 100]];
const WORDS = [
  ["Adjacency list", "A dictionary from each node to its neighbours."], ["Amortized", "Cheap on average over many operations, even if one is slow now and then."], ["Brute force", "The simple solution that tries everything."],
  ["Edge case", "An unusual input: empty, one item, all equal, negative."], ["In-place", "Changing the input itself without a second list."], ["Invariant", "Something that stays true in every round of a loop."],
  ["Iterate", "To go through items one by one."], ["Leaf", "A tree node without children."], ["Memoization", "Saving answers of function calls so they aren't computed again."],
  ["Subarray, substring", "A stretch of neighbours, with no gaps."], ["Subsequence", "Items in their original order, gaps allowed."], ["Subset", "Any selection, where order doesn't matter."],
];
