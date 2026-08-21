from decimal import Decimal, getcontext
import math

def compute_pi(digits):
    # Extra precision to reduce rounding errors
    getcontext().prec = digits + 10

    C = 426880 * Decimal(10005).sqrt()
    
    M = 1
    L = 13591409
    X = 1
    K = 6
    S = Decimal(L)

    iterations = digits // 14 + 1  # Each term adds ~14 digits

    for i in range(1, iterations):
        M = (M * (K**3 - 16*K)) // (i**3)
        L += 545140134
        X *= -262537412640768000
        S += Decimal(M * L) / X
        K += 12

    pi = C / S
    return +pi  # Apply precision

digits = 1000
pi = compute_pi(digits)

print(pi)