# plano, desde, dura
cd /home/user/t/ci; i=0; :>lis.txt; while read p a d; do i=$((i+1)); ffmpeg -v error -y -ss $a -t $d -i t_$p.mp4 -an -r 24 -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p u$i.mp4 </dev/null; echo "file u$i.mp4" >> lis.txt; done <<X
a 0.2 11.2
b 0 6
c 0 9
g 0 5.4
d 0.3 10
e 0 5.4
b 7.3 6.6
e 5.6 7.5
f 0 3.2
X
ffmpeg -v error -y -f concat -safe 0 -i lis.txt -c copy jun.mp4; ffprobe -v error -show_entries format=duration -of csv=p=0 jun.mp4
