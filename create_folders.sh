
declare -A folders=(
    ["AI ChatBot"]="Prashant"
    ["Gamification_Habits"]="ayush"
    ["Peer_Support"]="ninad"
    ["Resource_Hub"]="arpita"
    ["Screening_Tests"]="aaryan"
    ["Student_Dashboard"]="system"
)

for folder in "${!folders[@]}"
do
    echo "Creating folder: $folder"

    mkdir -p "$folder"

    echo "" > "$folder/.gitkeep"

    git add "$folder/.gitkeep"

    git commit --author="${folders[$folder]} <${folders[$folder]}@example.com>" -m "Add empty folder $folder with .gitkeep"
done

echo "All folders created, staged, and committed."



# // Stpes : -


# chmod +x create_folders.sh
# ./create_folders.sh
# git push origin main