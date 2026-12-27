def fact(n):
    if n == 0 or n == 1:
     return 1
    else:
     return n * fact (n-1)

n = int(input("enter a element: "))
result = fact(n)
print("factorial: ",result)
print("best/average/worst case: o(n)")