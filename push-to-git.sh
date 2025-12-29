#!/bin/bash
# Script to push portfolio to GitHub

cd /Users/nathanamankwah/Desktop/CODE/PORTFOLIO

# Initialize git if not already initialized
if [ ! -d .git ]; then
    git init
fi

# Add all files
git add .

# Commit changes
git commit -m "Initial commit: Nathan's portfolio"

# Add remote if not already added
git remote remove origin 2>/dev/null
git remote add origin https://github.com/nathanamankw-ai/portfolio.git

# Set main branch and push
git branch -M main
git push -u origin main

echo "Done! Portfolio pushed to GitHub."

