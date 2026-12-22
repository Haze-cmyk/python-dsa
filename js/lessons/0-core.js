/* Course data starts here. Each stage file calls lesson({...}) once per lesson.
   Prose uses a tiny markup: ~code~, **bold**, "- " for list items, blank line for a new paragraph.
   lc is a list of [LeetCode number, tip]. After changing it, run: python3 tools/build_problems.py */
const STAGES = [
  { name: "Python you need", goal: "Read and write enough Python to solve problems" },
  { name: "First tools", goal: "Measure speed, then use arrays and hash maps" },
  { name: "Search and pointers", goal: "Replace nested loops with one clever pass" },
  { name: "Stacks, queues, links", goal: "Control the order in which data comes back" },
  { name: "Recursion and trees", goal: "Break a problem into smaller copies of itself" },
  { name: "Graphs and backtracking", goal: "Explore maps, networks and every possible choice" },
  { name: "Optimise", goal: "Find the best answer without trying everything twice" },
];
const LESSONS = [];
const lesson = (o) => LESSONS.push(o);

/* Helper code loaded before an example or exercise that says pre: "list" or pre: "tree" */
const HELPERS = {
  list: String.raw`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def build(values):
    """[1, 2, 3] becomes 1 -> 2 -> 3"""
    dummy = tail = ListNode()
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next

def to_list(node):
    """1 -> 2 -> 3 becomes [1, 2, 3]"""
    out = []
    while node and len(out) < 50:
        out.append(node.val)
        node = node.next
    return out
`,
  tree: String.raw`from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def tree(values):
    """Build a tree from LeetCode's level order list. None means no child."""
    if not values:
        return None
    it = iter(values)
    root = TreeNode(next(it))
    q = deque([root])
    while q:
        node = q.popleft()
        for side in ("left", "right"):
            v = next(it, None)
            if v is not None:
                setattr(node, side, TreeNode(v))
                q.append(getattr(node, side))
    return root
`,
};
