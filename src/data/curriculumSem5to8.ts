import type { Language } from '../types/visualizer';

export type Sem5to8Id =
  | 'quick-sort'
  | 'sliding-window'
  | 'bfs-graph'
  | 'dijkstra'
  | 'knapsack-dp'
  | 'lcs-dp'
  | 'topological-sort'
  | 'mod-exp'
  | 'kmp-search';

export const TEMPLATES_SEM_5_TO_8: Record<Language, Record<Sem5to8Id, string>> = {
  python: {
    'quick-sort': `def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1

def quick_sort(arr, low, high):
    if low < high:
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi - 1)
        quick_sort(arr, pi + 1, high)

nums = [10, 7, 8, 9, 1, 5]
quick_sort(nums, 0, len(nums) - 1)
print("Sorted:", nums)`,

    'sliding-window': `def max_subarray_sum(arr, k):
    window_sum = sum(arr[:k])
    max_sum = window_sum
    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        if window_sum > max_sum:
            max_sum = window_sum
    return max_sum

nums = [2, 1, 5, 1, 3, 2]
print("Max sum (k=3):", max_subarray_sum(nums, 3))`,

    'bfs-graph': `from collections import deque

def bfs(graph, start):
    visited = set([start])
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in visited:
                visited.add(nxt)
                queue.append(nxt)
    return order

adj = {0: [1, 2], 1: [3, 4], 2: [4], 3: [], 4: []}
print("BFS order:", bfs(adj, 0))`,

    'dijkstra': `import heapq

def dijkstra(graph, start, n):
    dist = [999] * n
    dist[start] = 0
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in graph[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(pq, (dist[v], v))
    return dist

adj = {0: [(1, 4), (2, 1)], 1: [(3, 1)], 2: [(1, 2), (3, 5)], 3: []}
print("Distances:", dijkstra(adj, 0, 4))`,

    'knapsack-dp': `def knapsack(weights, values, cap):
    n = len(weights)
    dp = [0] * (cap + 1)
    for i in range(n):
        for w in range(cap, weights[i] - 1, -1):
            dp[w] = max(dp[w], dp[w - weights[i]] + values[i])
    return dp[cap]

wt = [1, 3, 4]
val = [15, 20, 30]
print("Max value:", knapsack(wt, val, 4))`,

    'lcs-dp': `def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]

print("LCS length:", lcs("AGGTAB", "GXTXAYB"))`,

    'topological-sort': `from collections import deque

def topo_sort(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque([i for i in range(n) if indeg[i] == 0])
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order

print("Order:", topo_sort(4, [(0, 1), (0, 2), (1, 3), (2, 3)]))`,

    'mod-exp': `def mod_pow(base, exp, mod):
    res = 1
    base %= mod
    while exp > 0:
        if exp % 2 == 1:
            res = (res * base) % mod
        base = (base * base) % mod
        exp //= 2
    return res

print("2^10 mod 1000 =", mod_pow(2, 10, 1000))`,

    'kmp-search': `def kmp_search(text, pat):
    lps = [0] * len(pat)
    length, i = 0, 1
    while i < len(pat):
        if pat[i] == pat[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length > 0:
            length = lps[length - 1]
        else:
            i += 1
    i = j = 0
    while i < len(text):
        if text[i] == pat[j]:
            i += 1; j += 1
            if j == len(pat):
                return i - j
        elif j > 0:
            j = lps[j - 1]
        else:
            i += 1
    return -1

print("Pattern at:", kmp_search("abxabcabcaby", "abcaby"))`,
  },

  c: {
    'quick-sort': `#include <stdio.h>

int partition(int arr[], int low, int high) {
    int pivot = arr[high], i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
    }
    int t = arr[i + 1]; arr[i + 1] = arr[high]; arr[high] = t;
    return i + 1;
}

void quickSort(int arr[], int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}

int main() {
    int nums[] = {10, 7, 8, 9, 1, 5};
    quickSort(nums, 0, 5);
    printf("Sorted: %d %d\\n", nums[0], nums[5]);
    return 0;
}`,

    'sliding-window': `#include <stdio.h>

int maxSubarraySum(int arr[], int n, int k) {
    int windowSum = 0;
    for (int i = 0; i < k; i++) windowSum += arr[i];
    int maxSum = windowSum;
    for (int i = k; i < n; i++) {
        windowSum += arr[i] - arr[i - k];
        if (windowSum > maxSum) maxSum = windowSum;
    }
    return maxSum;
}

int main() {
    int nums[] = {2, 1, 5, 1, 3, 2};
    printf("Max sum: %d\\n", maxSubarraySum(nums, 6, 3));
    return 0;
}`,

    'bfs-graph': `#include <stdio.h>

int main() {
    int adj[5][5] = {{0,1,1,0,0},{0,0,0,1,1},{0,0,0,0,1},{0,0,0,0,0},{0,0,0,0,0}};
    int visited[5] = {1,0,0,0,0}, q[5], front = 0, rear = 0;
    q[rear++] = 0;
    while (front < rear) {
        int u = q[front++];
        printf("%d ", u);
        for (int v = 0; v < 5; v++) {
            if (adj[u][v] && !visited[v]) {
                visited[v] = 1;
                q[rear++] = v;
            }
        }
    }
    return 0;
}`,

    'dijkstra': `#include <stdio.h>

int main() {
    int w[4][4] = {{0,4,1,999},{999,0,999,1},{999,2,0,5},{999,999,999,0}};
    int dist[4] = {0, 999, 999, 999}, vis[4] = {0,0,0,0};
    for (int c = 0; c < 4; c++) {
        int u = -1;
        for (int i = 0; i < 4; i++)
            if (!vis[i] && (u == -1 || dist[i] < dist[u])) u = i;
        vis[u] = 1;
        for (int v = 0; v < 4; v++)
            if (dist[u] + w[u][v] < dist[v]) dist[v] = dist[u] + w[u][v];
    }
    printf("Dist to 3: %d\\n", dist[3]);
    return 0;
}`,

    'knapsack-dp': `#include <stdio.h>

int main() {
    int wt[] = {1, 3, 4}, val[] = {15, 20, 30}, cap = 4;
    int dp[5] = {0};
    for (int i = 0; i < 3; i++) {
        for (int w = cap; w >= wt[i]; w--) {
            int cand = dp[w - wt[i]] + val[i];
            if (cand > dp[w]) dp[w] = cand;
        }
    }
    printf("Max value: %d\\n", dp[cap]);
    return 0;
}`,

    'lcs-dp': `#include <stdio.h>

int main() {
    char a[] = "AGGTAB", b[] = "GXTXAYB";
    int dp[7][8] = {0};
    for (int i = 1; i <= 6; i++) {
        for (int j = 1; j <= 7; j++) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = (dp[i - 1][j] > dp[i][j - 1]) ? dp[i - 1][j] : dp[i][j - 1];
        }
    }
    printf("LCS length: %d\\n", dp[6][7]);
    return 0;
}`,

    'topological-sort': `#include <stdio.h>

int main() {
    int adj[4][4] = {{0,1,1,0},{0,0,0,1},{0,0,0,1},{0,0,0,0}};
    int indeg[4] = {0, 1, 1, 2}, q[4], front = 0, rear = 0;
    for (int i = 0; i < 4; i++) if (indeg[i] == 0) q[rear++] = i;
    while (front < rear) {
        int u = q[front++];
        printf("%d ", u);
        for (int v = 0; v < 4; v++) {
            if (adj[u][v] && --indeg[v] == 0) q[rear++] = v;
        }
    }
    return 0;
}`,

    'mod-exp': `#include <stdio.h>

long long modPow(long long base, long long exp, long long mod) {
    long long res = 1;
    base %= mod;
    while (exp > 0) {
        if (exp % 2 == 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp /= 2;
    }
    return res;
}

int main() {
    printf("2^10 mod 1000 = %lld\\n", modPow(2, 10, 1000));
    return 0;
}`,

    'kmp-search': `#include <stdio.h>
#include <string.h>

int main() {
    char text[] = "abxabcabcaby", pat[] = "abcaby";
    int n = strlen(text), m = strlen(pat), lps[6] = {0}, len = 0, i = 1;
    while (i < m) {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }
    int j = 0; i = 0;
    while (i < n) {
        if (text[i] == pat[j]) { i++; j++; if (j == m) { printf("At: %d\\n", i - j); break; } }
        else if (j > 0) j = lps[j - 1];
        else i++;
    }
    return 0;
}`,
  },

  cpp: {
    'quick-sort': `#include <iostream>
#include <vector>
using namespace std;

int partition(vector<int>& arr, int low, int high) {
    int pivot = arr[high], i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) swap(arr[++i], arr[j]);
    }
    swap(arr[i + 1], arr[high]);
    return i + 1;
}

void quickSort(vector<int>& arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}

int main() {
    vector<int> nums = {10, 7, 8, 9, 1, 5};
    quickSort(nums, 0, nums.size() - 1);
    cout << "Sorted" << endl;
    return 0;
}`,

    'sliding-window': `#include <iostream>
#include <vector>
using namespace std;

int maxSubarraySum(const vector<int>& arr, int k) {
    int windowSum = 0;
    for (int i = 0; i < k; i++) windowSum += arr[i];
    int maxSum = windowSum;
    for (int i = k; i < (int)arr.size(); i++) {
        windowSum += arr[i] - arr[i - k];
        maxSum = max(maxSum, windowSum);
    }
    return maxSum;
}

int main() {
    vector<int> nums = {2, 1, 5, 1, 3, 2};
    cout << "Max sum: " << maxSubarraySum(nums, 3) << endl;
    return 0;
}`,

    'bfs-graph': `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    vector<vector<int>> adj = {{1, 2}, {3, 4}, {4}, {}, {}};
    vector<bool> vis(5, false);
    queue<int> q;
    vis[0] = true; q.push(0);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        cout << u << " ";
        for (int v : adj[u]) {
            if (!vis[v]) { vis[v] = true; q.push(v); }
        }
    }
    return 0;
}`,

    'dijkstra': `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    vector<vector<pair<int,int>>> adj = {{{1,4},{2,1}}, {{3,1}}, {{1,2},{3,5}}, {}};
    vector<int> dist(4, 999);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[0] = 0; pq.push({0, 0});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    cout << "Dist to 3: " << dist[3] << endl;
    return 0;
}`,

    'knapsack-dp': `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> wt = {1, 3, 4}, val = {15, 20, 30};
    int cap = 4;
    vector<int> dp(cap + 1, 0);
    for (int i = 0; i < 3; i++) {
        for (int w = cap; w >= wt[i]; w--)
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
    }
    cout << "Max value: " << dp[cap] << endl;
    return 0;
}`,

    'lcs-dp': `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int main() {
    string a = "AGGTAB", b = "GXTXAYB";
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = (a[i-1] == b[j-1]) ? dp[i-1][j-1] + 1 : max(dp[i-1][j], dp[i][j-1]);
    cout << "LCS: " << dp[m][n] << endl;
    return 0;
}`,

    'topological-sort': `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    vector<vector<int>> adj = {{1, 2}, {3}, {3}, {}};
    vector<int> indeg = {0, 1, 1, 2};
    queue<int> q;
    for (int i = 0; i < 4; i++) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        cout << u << " ";
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return 0;
}`,

    'mod-exp': `#include <iostream>
using namespace std;

long long modPow(long long base, long long exp, long long mod) {
    long long res = 1;
    base %= mod;
    while (exp > 0) {
        if (exp & 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}

int main() {
    cout << "2^10 mod 1000 = " << modPow(2, 10, 1000) << endl;
    return 0;
}`,

    'kmp-search': `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int main() {
    string text = "abxabcabcaby", pat = "abcaby";
    vector<int> lps(pat.size(), 0);
    for (int i = 1, len = 0; i < (int)pat.size();) {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else i++;
    }
    for (int i = 0, j = 0; i < (int)text.size();) {
        if (text[i] == pat[j]) { i++; j++; if (j == (int)pat.size()) { cout << "At: " << i - j << endl; break; } }
        else if (j > 0) j = lps[j - 1];
        else i++;
    }
    return 0;
}`,
  },

  java: {
    'quick-sort': `import java.util.Arrays;

public class Main {
    static int partition(int[] arr, int low, int high) {
        int pivot = arr[high], i = low - 1;
        for (int j = low; j < high; j++) {
            if (arr[j] <= pivot) {
                i++;
                int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
            }
        }
        int t = arr[i + 1]; arr[i + 1] = arr[high]; arr[high] = t;
        return i + 1;
    }

    static void quickSort(int[] arr, int low, int high) {
        if (low < high) {
            int pi = partition(arr, low, high);
            quickSort(arr, low, pi - 1);
            quickSort(arr, pi + 1, high);
        }
    }

    public static void main(String[] args) {
        int[] nums = {10, 7, 8, 9, 1, 5};
        quickSort(nums, 0, nums.length - 1);
        System.out.println(Arrays.toString(nums));
    }
}`,

    'sliding-window': `public class Main {
    static int maxSubarraySum(int[] arr, int k) {
        int windowSum = 0;
        for (int i = 0; i < k; i++) windowSum += arr[i];
        int maxSum = windowSum;
        for (int i = k; i < arr.length; i++) {
            windowSum += arr[i] - arr[i - k];
            maxSum = Math.max(maxSum, windowSum);
        }
        return maxSum;
    }

    public static void main(String[] args) {
        int[] nums = {2, 1, 5, 1, 3, 2};
        System.out.println("Max sum: " + maxSubarraySum(nums, 3));
    }
}`,

    'bfs-graph': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[][] adj = {{1, 2}, {3, 4}, {4}, {}, {}};
        boolean[] vis = new boolean[5];
        Queue<Integer> q = new LinkedList<>();
        vis[0] = true; q.add(0);
        while (!q.isEmpty()) {
            int u = q.poll();
            System.out.print(u + " ");
            for (int v : adj[u]) {
                if (!vis[v]) { vis[v] = true; q.add(v); }
            }
        }
    }
}`,

    'dijkstra': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[][][] adj = {{{1,4},{2,1}}, {{3,1}}, {{1,2},{3,5}}, {}};
        int[] dist = {0, 999, 999, 999};
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.add(new int[]{0, 0});
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d > dist[u]) continue;
            for (int[] e : adj[u]) {
                if (dist[u] + e[1] < dist[e[0]]) {
                    dist[e[0]] = dist[u] + e[1];
                    pq.add(new int[]{dist[e[0]], e[0]});
                }
            }
        }
        System.out.println(Arrays.toString(dist));
    }
}`,

    'knapsack-dp': `public class Main {
    public static void main(String[] args) {
        int[] wt = {1, 3, 4}, val = {15, 20, 30};
        int cap = 4;
        int[] dp = new int[cap + 1];
        for (int i = 0; i < wt.length; i++) {
            for (int w = cap; w >= wt[i]; w--) {
                dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
            }
        }
        System.out.println("Max value: " + dp[cap]);
    }
}`,

    'lcs-dp': `public class Main {
    public static void main(String[] args) {
        String a = "AGGTAB", b = "GXTXAYB";
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1] + 1;
                else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        System.out.println("LCS: " + dp[a.length()][b.length()]);
    }
}`,

    'topological-sort': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[][] adj = {{1, 2}, {3}, {3}, {}};
        int[] indeg = {0, 1, 1, 2};
        Queue<Integer> q = new LinkedList<>();
        for (int i = 0; i < 4; i++) if (indeg[i] == 0) q.add(i);
        while (!q.isEmpty()) {
            int u = q.poll();
            System.out.print(u + " ");
            for (int v : adj[u]) if (--indeg[v] == 0) q.add(v);
        }
    }
}`,

    'mod-exp': `public class Main {
    static long modPow(long base, long exp, long mod) {
        long res = 1;
        base %= mod;
        while (exp > 0) {
            if ((exp & 1) == 1) res = (res * base) % mod;
            base = (base * base) % mod;
            exp >>= 1;
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println("2^10 mod 1000 = " + modPow(2, 10, 1000));
    }
}`,

    'kmp-search': `public class Main {
    public static void main(String[] args) {
        String text = "abxabcabcaby", pat = "abcaby";
        int[] lps = new int[pat.length()];
        for (int i = 1, len = 0; i < pat.length();) {
            if (pat.charAt(i) == pat.charAt(len)) lps[i++] = ++len;
            else if (len > 0) len = lps[len - 1];
            else i++;
        }
        for (int i = 0, j = 0; i < text.length();) {
            if (text.charAt(i) == pat.charAt(j)) {
                i++; j++;
                if (j == pat.length()) { System.out.println("At: " + (i - j)); break; }
            } else if (j > 0) j = lps[j - 1];
            else i++;
        }
    }
}`,
  },

  javascript: {
    'quick-sort': `function partition(arr, low, high) {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}

function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low < high) {
    const pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
}

const nums = [10, 7, 8, 9, 1, 5];
quickSort(nums);
console.log("Sorted:", nums);`,

    'sliding-window': `function maxSubarraySum(arr, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += arr[i];
  let maxSum = windowSum;
  for (let i = k; i < arr.length; i++) {
    windowSum += arr[i] - arr[i - k];
    maxSum = Math.max(maxSum, windowSum);
  }
  return maxSum;
}

console.log("Max sum:", maxSubarraySum([2, 1, 5, 1, 3, 2], 3));`,

    'bfs-graph': `function bfs(adj, start) {
  const visited = new Set([start]);
  const queue = [start];
  const order = [];
  while (queue.length > 0) {
    const u = queue.shift();
    order.push(u);
    for (const v of adj[u]) {
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
      }
    }
  }
  return order;
}

console.log("BFS:", bfs({ 0: [1, 2], 1: [3, 4], 2: [4], 3: [], 4: [] }, 0));`,

    'dijkstra': `function dijkstra(adj, start, n) {
  const dist = Array(n).fill(999);
  const vis = Array(n).fill(false);
  dist[start] = 0;
  for (let c = 0; c < n; c++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
    }
    vis[u] = true;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist;
}

const adj = [[[1, 4], [2, 1]], [[3, 1]], [[1, 2], [3, 5]], []];
console.log("Distances:", dijkstra(adj, 0, 4));`,

    'knapsack-dp': `function knapsack(wt, val, cap) {
  const dp = Array(cap + 1).fill(0);
  for (let i = 0; i < wt.length; i++) {
    for (let w = cap; w >= wt[i]; w--) {
      dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
    }
  }
  return dp[cap];
}

console.log("Max value:", knapsack([1, 3, 4], [15, 20, 30], 4));`,

    'lcs-dp': `function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

console.log("LCS:", lcs("AGGTAB", "GXTXAYB"));`,

    'topological-sort': `function topoSort(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = Array(n).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }
  const q = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
  const order = [];
  while (q.length) {
    const u = q.shift();
    order.push(u);
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return order;
}

console.log("Order:", topoSort(4, [[0, 1], [0, 2], [1, 3], [2, 3]]));`,

    'mod-exp': `function modPow(base, exp, mod) {
  let res = 1;
  base %= mod;
  while (exp > 0) {
    if (exp % 2 === 1) res = (res * base) % mod;
    base = (base * base) % mod;
    exp = Math.floor(exp / 2);
  }
  return res;
}

console.log("2^10 mod 1000 =", modPow(2, 10, 1000));`,

    'kmp-search': `function kmpSearch(text, pat) {
  const lps = Array(pat.length).fill(0);
  for (let i = 1, len = 0; i < pat.length;) {
    if (pat[i] === pat[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else i++;
  }
  for (let i = 0, j = 0; i < text.length;) {
    if (text[i] === pat[j]) {
      i++; j++;
      if (j === pat.length) return i - j;
    } else if (j > 0) j = lps[j - 1];
    else i++;
  }
  return -1;
}

console.log("At:", kmpSearch("abxabcabcaby", "abcaby"));`,
  },
};
