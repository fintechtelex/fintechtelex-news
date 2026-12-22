"""Fintech Telex daily run, 22 December 2026."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daily_a import ARTICLES_A
from daily_b import ARTICLES_B
ARTICLES = ARTICLES_A + ARTICLES_B
