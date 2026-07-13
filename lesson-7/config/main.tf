provider "aws" {
  region = "eu-central-1"
}


resource "aws_s3_bucket" "my_bucket" {
  bucket = "bogdan-terraform-test-20260610"
}
