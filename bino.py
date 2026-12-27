# def binomial(n,r):
#     if r == 0 or r == n:
#         return 1
#     return binomial(n-1,r-1) + binomial(n-1,r)
# n,r = map(int,input("enter n and r: ").split())
# print(f"{n},{r}={binomial(n,r)}")
# graph = {
#     'A': ['B', 'C'],
#     'B': ['D', 'E'],
#     'C': ['F'],
#     'D': [],
#     'E': [],
#     'F': []
# }

# visited = []

# def dfs(node):

#     if node not in visited:

#         print(node)

#         visited.append(node)

#         for n in graph[node]:
#             dfs(n)

# dfs('A')
A = [[1, 2],
     [3, 4]]

B = [[5, 6],
     [7, 8]]

C = [[0, 0],
     [0, 0]]

for i in range(2):

    for j in range(2):

        for k in range(2):

            C[i][j] += A[i][k] * B[k][j]

print("Result Matrix:")

for row in C:
    print(row)