if git pull; then
    On_Green='\033[42m'
    Color_Off='\033[0m'
    echo -e "${On_Green}GIT PULL - SUCCESS${Color_Off}"
    if pm2 restart "Eduwity - SSP Live"; then
        echo -e "${On_Green}PM2 RESTARTED 'Eduwity - SSP Live' - SUCCESS${Color_Off}"
    else
        Color_Off='\033[0m'
        On_Red='\033[41m'
        echo -e "${On_Red}Something went wrong while 'PM2 RESTART'${Color_Off}"
    fi
else
    Color_Off='\033[0m'
    On_Red='\033[41m'
    echo -e "${On_Red}Something went wrong while 'GIT PULL'${Color_Off}"
fi
